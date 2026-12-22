#!/usr/bin/env python3
"""
Utviklingsverktøy: Fler-persona GEO- og semantisk katalogrevisor for Utekos.
Bruker Google Antigravity Python SDK (`google-antigravity`) koblet direkte til
MCP Toolbox for Databases (`config/mcp-toolbox/tools.yaml`) via McpStdioServer.

VIKTIG: Kun for lokal utvikling og QA — inngår aldri i Next.js/Vercel runtime.

Forutsetninger:
  1. pip install google-antigravity
  2. Installer `toolbox` (MCP Toolbox for Databases: https://mcp-toolbox.dev)
  3. Eksponer GEMINI_API_KEY, SUPABASE_DB_HOST og SUPABASE_DB_PASSWORD (for ai_catalog_reader)

Kjøring:
  python3 scripts/seo/antigravity-geo-audit.py
"""

from __future__ import annotations

import asyncio
import os
import shutil
import sys
from pathlib import Path

BUYER_PERSONAS: list[tuple[str, str]] = [
    (
        "Hytteeier uten innlagt strøm",
        "Vi kommer ofte opp til iskald hytte på fredagskvelden og fryser på føttene de første timene. "
        "Bruk hybrid_search_utekos og audit_buyer_prompt_gap til å sjekke hvilket produkt og hvilken "
        "artikkel som treffer, og vurder om produktdataene svarer tydelig på behovet.",
    ),
    (
        "Helårsbader på Vestlandet",
        "Jeg bader ute hele vinteren i regn og vind og trenger en vanntett kåpe jeg kan trekke rett "
        "over vått badetøy med dokumentert vannsøyle. Sjekk dekningen i ai_catalog og rapporter "
        "cosinus-likhet og eventuelle manglende attributter.",
    ),
    (
        "Bobil-eier med lite skapplass og dunallergi",
        "Vi reiser med bobil i NBCC, har dunallergi og vil ha noe lett som tåler gnister fra bålpanne "
        "og kan komprimeres mest mulig i skapet. Finn beste produktkombinasjon via MCP-verktøyene og "
        "påpek eventuelle semantiske hull.",
    ),
]


def verify_environment(tools_file: Path) -> bool:
    missing = [
        var
        for var in ("GEMINI_API_KEY", "SUPABASE_DB_HOST", "SUPABASE_DB_PASSWORD")
        if not os.environ.get(var)
    ]
    if not tools_file.exists():
        print(f"Mangler MCP Toolbox-konfigurasjon: {tools_file}", file=sys.stderr)
        return False
    if shutil.which("toolbox") is None:
        print(
            "Fant ikke `toolbox`-binæren i PATH. Installer MCP Toolbox fra https://mcp-toolbox.dev "
            "før du kjører live SDK-revisjon.",
            file=sys.stderr,
        )
        return False
    if missing:
        print(
            f"Mangler påkrevde miljøvariabler for live MCP Toolbox-tilkobling: {', '.join(missing)}",
            file=sys.stderr,
        )
        return False
    return True


async def run_audit() -> int:
    repo_root = Path(__file__).resolve().parents[2]
    tools_file = repo_root / "config" / "mcp-toolbox" / "tools.yaml"

    try:
        from google.antigravity import Agent, LocalAgentConfig, types
    except ImportError:
        print(
            "Pakken `google-antigravity` er ikke installert i dette Python-miljøet.\n"
            "Installer i et eget virtualenv med:\n"
            "  pip install google-antigravity",
            file=sys.stderr,
        )
        return 1

    if not verify_environment(tools_file):
        return 1

    config = LocalAgentConfig(
        system_instructions=(
            "Du er en streng GEO- og e-handelsrevisor for Utekos. "
            "Bruk KUN MCP-verktøyene fra utekos_toolbox (hybrid_search_utekos, "
            "semantic_search_utekos, audit_buyer_prompt_gap) til å hente faktiske "
            "databasetreff og cosinus-scorer. Oppgi alle resultater i en strukturert "
            "Markdown-tabell uten å finne på produktfakta."
        ),
        mcp_servers=[
            types.McpStdioServer(
                name="utekos_toolbox",
                command="toolbox",
                args=["--tools-file", str(tools_file), "--stdio"],
            )
        ],
    )

    async with Agent(config) as agent:
        for persona_name, prompt in BUYER_PERSONAS:
            print(f"\n## Persona: {persona_name}\n")
            response = await agent.chat(prompt)
            async for call in response.tool_calls:
                print(f"> [MCP Tool] `{call.name}` args={call.args}")
            async for token in response:
                sys.stdout.write(token)
                sys.stdout.flush()
            print()

    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(run_audit()))
