# Otimiza imagens selecionadas de public com Pillow e preserva a primeira cópia em uma pasta externa ao projeto.
from pathlib import Path
from shutil import copy2
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
BACKUP = ROOT.parent / "backup-imagens-portfolio"

# Cada item define o caminho, os limites de largura e altura e a qualidade usada apenas para WebP.
images = [
    ("favicon.png", (48, 48), 95),
    ("images/brand/logo.png", (256, 256), 95),
    ("images/brand/og-image.png", (1200, 630), 90),
    ("images/profile/hero-portrait.png", (1000, 1400), 95),
    ("images/projects/projetae.webp", (1280, 720), 85),
    ("images/projects/studio-voce-bonita.webp", (1280, 720), 85),
    ("images/projects/edivaldo-bebidas.webp", (1280, 720), 85),
]

total_before = 0
total_after = 0

print("\nOTIMIZACAO DE IMAGENS\n")

for relative_path, dimensions, quality in images:
    source = PUBLIC / relative_path

    if not source.exists():
        print(f"Ignorado: {source.name}")
        continue

    backup = BACKUP / relative_path
    backup.parent.mkdir(parents=True, exist_ok=True)

    if not backup.exists():
        copy2(source, backup)

    before = source.stat().st_size

    temporary = source.with_name(
        f"{source.stem}.tmp{source.suffix}"
    )

    # Parte da cópia inicial para evitar perdas sucessivas. Corrige a orientação e reduz sem ampliar nem deformar.
    with Image.open(backup) as original:
        image = ImageOps.exif_transpose(original)
        image.thumbnail(dimensions, Image.Resampling.LANCZOS)

        if source.suffix.lower() == ".webp":
            image.save(
                temporary,
                format="WEBP",
                quality=quality,
                method=6
            )
        else:
            image.save(
                temporary,
                format="PNG",
                optimize=True
            )

    # Substitui a versão atual somente se o arquivo temporário ocupar menos espaço.
    if temporary.stat().st_size < before:
        temporary.replace(source)
    else:
        temporary.unlink()

    after = source.stat().st_size
    reduction = (1 - after / before) * 100

    total_before += before
    total_after += after

    print(f"{source.name}")
    print(f"  Antes:   {before / 1024:.2f} KB")
    print(f"  Depois:  {after / 1024:.2f} KB")
    print(f"  Reducao: {reduction:.1f}%\n")

print("-" * 40)
print(f"Total antes:  {total_before / 1024:.2f} KB")
print(f"Total depois: {total_after / 1024:.2f} KB")

if total_before:
    print(
        f"Reducao total: "
        f"{(1 - total_after / total_before) * 100:.1f}%"
    )

print(f"\nBackup: {BACKUP}")