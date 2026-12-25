"""Pacote fonte determinístico, lista explícita."""
from pathlib import Path
import hashlib
import sys
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
ROOT=Path(__file__).resolve().parents[1]
FILES=(
    '.github/workflows/ci.yml',
    '.gitignore',
    'LICENSE',
    'README.md',
    'docs/BUSCA-NA-LISTA.md',
    'docs/ENGENHARIA_REVERSA.md',
    'docs/FONTES.md',
    'docs/specs/revisoes-entre-abas.md',
    'index.html',
    'package-lock.json',
    'package.json',
    'public/notices/STEP-Bible.txt',
    'scripts/browser.mjs',
    'scripts/notices.mjs',
    'scripts/package.py',
    'src/App.tsx',
    'src/assets/DM-Sans-LICENSE.txt',
    'src/assets/dm-sans.woff2',
    'src/cards.ts',
    'src/dates.ts',
    'src/main.tsx',
    'src/review.ts',
    'src/search.ts',
    'src/storage.ts',
    'src/style.css',
    'tests/package_test.py',
    'tests/progress-storage.test.ts',
    'tests/progress.test.ts',
    'tests/recent-reviews.test.ts',
    'tests/review.test.ts',
    'tests/search.test.ts',
    'tsconfig.json',
    'vite.config.ts',
)
def checked(path):
    absolute=path.absolute()
    if any(part.is_symlink() for part in (absolute,*absolute.parents)):
        raise ValueError('Symlink não permitido')
    return absolute.resolve()
def pack(output):
    output=checked(output)
    if output.is_relative_to(ROOT) or not output.parent.is_dir():
        raise ValueError('Saída deve ficar fora da árvore')
    payload=[]
    for name in FILES:
        path=checked(ROOT/name)
        if not path.is_relative_to(ROOT) or not path.is_file():
            raise ValueError('Fonte inválida')
        payload.append((name,path.read_bytes()))
    with ZipFile(output,'x',compression=ZIP_DEFLATED,compresslevel=9) as archive:
        for name,data in sorted(payload):
            info=ZipInfo(name,(2026,1,1,0,0,0))
            info.external_attr=0o100644 << 16
            archive.writestr(info,data,compress_type=ZIP_DEFLATED,compresslevel=9)
    with ZipFile(output) as archive:
        assert archive.testzip() is None
    print('ZIP',output.stat().st_size,'bytes SHA256',hashlib.sha256(output.read_bytes()).hexdigest())
if __name__=='__main__':
    pack(Path(sys.argv[1]))
