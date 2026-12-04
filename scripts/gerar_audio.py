import base64
import json
import os
import re
import sys
from pathlib import Path

import requests
from dotenv import load_dotenv

MODEL_ID = "eleven_v3"
LIMPAR_TAGS_COLCHETES = False
API_URL = "https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps"


def preparar_texto(texto: str) -> str:
    """Remove cabeçalhos de cena/tempo ([0:00 - 0:09 | Cena 1: ...]).
    Quando LIMPAR_TAGS_COLCHETES=False, mantém intactas as tags de emoção ([sighs], [whispering], etc.).
    """
    if LIMPAR_TAGS_COLCHETES:
        limpo = re.sub(r"\[.*?\]", "", texto, flags=re.DOTALL)
    else:
        limpo = re.sub(r"\[\s*\d+:\d+[^\]]*\]", "", texto)
    limpo = re.sub(r"\s+", " ", limpo).strip()
    return limpo


def filtrar_tags_palavras(palavras: list[dict]) -> list[dict]:
    """Remove tags de emoção entre colchetes ([sighs], [chuckles nervously], etc.) dos segments de legenda."""
    filtradas: list[dict] = []
    dentro_tag = False
    for palavra in palavras:
        texto = palavra["text"].strip()
        if not texto:
            continue
        if dentro_tag:
            if "]" in texto:
                dentro_tag = False
            continue
        if texto.startswith("["):
            if not texto.endswith("]"):
                dentro_tag = True
            continue
        if texto.endswith("]"):
            continue
        filtradas.append(palavra)
    return filtradas


def alignment_para_palavras(alignment: dict) -> list[dict]:
    """Converte o alignment por caractere da ElevenLabs em lista de palavras com startSec/endSec."""
    chars = alignment.get("characters", [])
    starts = alignment.get("character_start_times_seconds", [])
    ends = alignment.get("character_end_times_seconds", [])

    palavras: list[dict] = []
    palavra_atual: list[str] = []
    inicio_atual: float | None = None
    fim_atual: float | None = None

    for ch, st, en in zip(chars, starts, ends):
        if ch.isspace():
            if palavra_atual and inicio_atual is not None and fim_atual is not None:
                palavras.append(
                    {
                        "text": "".join(palavra_atual),
                        "startSec": round(float(inicio_atual), 2),
                        "endSec": round(float(fim_atual), 2),
                    }
                )
                palavra_atual = []
                inicio_atual = None
                fim_atual = None
        else:
            if inicio_atual is None:
                inicio_atual = st
            palavra_atual.append(ch)
            fim_atual = en

    if palavra_atual and inicio_atual is not None and fim_atual is not None:
        palavras.append(
            {
                "text": "".join(palavra_atual),
                "startSec": round(float(inicio_atual), 2),
                "endSec": round(float(fim_atual), 2),
            }
        )

    return palavras


def gerar(caminho_roteiro: str, nome_ep: str) -> None:
    load_dotenv()

    api_key = os.getenv("ELEVENLABS_API_KEY", "").strip()
    voice_id = os.getenv("ELEVENLABS_VOICE_ID", "").strip()

    if not api_key:
        print("Erro: ELEVENLABS_API_KEY não definida no arquivo .env.", file=sys.stderr)
        sys.exit(1)
    if not voice_id:
        print("Erro: ELEVENLABS_VOICE_ID não definida no arquivo .env.", file=sys.stderr)
        sys.exit(1)

    texto_bruto = Path(caminho_roteiro).read_text(encoding="utf-8")
    texto = preparar_texto(texto_bruto)
    if not texto:
        print("Erro: o roteiro ficou vazio após remover as marcações.", file=sys.stderr)
        sys.exit(1)

    url = API_URL.format(voice_id=voice_id)
    headers = {
        "xi-api-key": api_key,
        "Content-Type": "application/json",
    }
    payload = {
        "text": texto,
        "model_id": MODEL_ID,
        "voice_settings": {
            "stability": 0.30,
            "similarity_boost": 0.75,
        },
    }

    response = requests.post(url, headers=headers, json=payload, timeout=120)
    if not response.ok:
        print(
            f"Erro na API da ElevenLabs ({response.status_code}): {response.text}",
            file=sys.stderr,
        )
        sys.exit(1)

    data = response.json()
    audio_b64 = data.get("audio_base64")
    if not audio_b64:
        print("Erro: resposta da ElevenLabs não contém audio_base64.", file=sys.stderr)
        sys.exit(1)

    pasta_audio = Path("public/audio")
    pasta_audio.mkdir(parents=True, exist_ok=True)
    arquivo_mp3 = pasta_audio / f"{nome_ep}.mp3"
    arquivo_mp3.write_bytes(base64.b64decode(audio_b64))

    alignment = data.get("alignment") or data.get("normalized_alignment") or {}
    palavras = filtrar_tags_palavras(alignment_para_palavras(alignment))
    ends = alignment.get("character_end_times_seconds") or []
    first_word_start = palavras[0]["startSec"] if palavras else 0.0
    duracao_total = (
        round(float(ends[-1]), 2)
        if ends
        else (palavras[-1]["endSec"] if palavras else 0.0)
    )

    pasta_scripts = Path("scripts")
    pasta_scripts.mkdir(parents=True, exist_ok=True)
    arquivo_timings = pasta_scripts / f"{nome_ep}-timings.json"
    arquivo_timings.write_text(
        json.dumps(
            {
                "episode": nome_ep,
                "voiceId": voice_id,
                "model": MODEL_ID,
                "firstWordStartSec": first_word_start,
                "totalDurationSec": duracao_total,
                "segments": palavras,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    print(f"Áudio salvo em: {arquivo_mp3}")
    print(f"Tempos salvos em: {arquivo_timings} ({len(palavras)} palavras, {duracao_total}s)")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Uso: python scripts/gerar_audio.py <arquivo_roteiro.txt> <nome_ep>")
        print("Exemplo: python scripts/gerar_audio.py scripts/ep2-roteiro.txt ep2")
        sys.exit(1)

    gerar(sys.argv[1], sys.argv[2])
