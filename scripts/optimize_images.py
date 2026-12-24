# Otimiza os recursos visuais do portfólio com Pillow.
# Preserva os arquivos originais em uma pasta externa ao projeto.

from pathlib import Path
from shutil import copy2
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
BACKUP = ROOT.parent / "backup-imagens-portfolio"

# Origem, destino, dimensões máximas e qualidade WebP.
images = [
    ("favicon.png", "favicon.png", (48, 48), 95),
    (
        "images/brand/logo.png",
        "images/brand/logo.webp",
        (192, 192),
        95,
    ),
    (
        "images/brand/og-image.png",
        "images/brand/og-image.png",
        (1200, 630),
        90,
    ),
    (
        "images/profile/hero-portrait.png",
        "images/profile/hero-portrait.webp",
        (1000, 1000),
        90,
    ),
    (
        "images/profile/hero-portrait.png",
        "images/profile/hero-portrait-mobile.webp",
        (640, 640),
        90,
    ),
    (
        "images/projects/projetae.webp",
        "images/projects/projetae.webp",
        (1280, 720),
        85,
    ),
    (
        "images/projects/studio-voce-bonita.webp",
        "images/projects/studio-voce-bonita.webp",
        (1280, 720),
        85,
    ),
    (
        "images/projects/edivaldo-bebidas.webp",
        "images/projects/edivaldo-bebidas.webp",
        (1280, 720),
        85,
    ),
]

print("\nOTIMIZACAO DE IMAGENS\n")

for source_path, output_path, dimensions, quality in images:
    source = PUBLIC / source_path
    output = PUBLIC / output_path
    backup = BACKUP / source_path

    # Preserva a primeira copia disponivel da imagem original.
    if not backup.exists():
        if not source.exists():
            print(f"Origem indisponivel: {source_path}")
            continue

        backup.parent.mkdir(parents=True, exist_ok=True)
        copy2(source, backup)

    output.parent.mkdir(parents=True, exist_ok=True)

    before = output.stat().st_size if output.exists() else None

    temporary = output.with_name(
        f"{output.stem}.tmp{output.suffix}"
    )

    try:
        # Redimensiona sem ampliar ou deformar a imagem.
        with Image.open(backup) as original:
            image = ImageOps.exif_transpose(original)
            image.thumbnail(dimensions, Image.Resampling.LANCZOS)

            if output.suffix.lower() == ".webp":
                image = image.convert("RGBA")

                image.save(
                    temporary,
                    format="WEBP",
                    quality=quality,
                    method=6,
                    alpha_quality=100,
                )
            else:
                image.save(
                    temporary,
                    format="PNG",
                    optimize=True,
                )

        # Evita substituir uma versao existente por outra maior.
        if before is None or temporary.stat().st_size < before:
            temporary.replace(output)

        after = output.stat().st_size

        print(f"{output.name}")
        print(f"  Tamanho: {after / 1024:.2f} KB")

        if before:
            reduction = (1 - after / before) * 100
            print(f"  Reducao adicional: {reduction:.1f}%")

        print()

    finally:
        if temporary.exists():
            temporary.unlink()

print(f"Backup: {BACKUP}")