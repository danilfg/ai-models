"""Package the small model downloader on its native CI runner."""
import argparse
import pathlib
import shutil
import subprocess
import sys
import tarfile

root = pathlib.Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("platform", choices=("macos-arm64", "macos-x64", "windows-x64", "linux-x64", "linux-arm64"))
parser.add_argument("--oras-license", type=pathlib.Path, required=True)
args = parser.parse_args()
binary = shutil.which("oras")
if not binary:
    raise SystemExit("ORAS not installed")
out = root / "dist"
subprocess.run([sys.executable, "-m", "PyInstaller", "--noconfirm", "--clean",
                "--onedir", "--windowed", "--name", "Model Downloader",
                "--paths", str(root), "--collect-data", "ai_models",
                "--add-binary", binary + ":.", "--add-data", str(args.oras_license.resolve()) + ":licenses/ORAS",
                "--distpath", str(out), str(root / "scripts" / "downloader_main.py")],
               cwd=root, check=True)
name = "model-downloader-" + args.platform
if args.platform.startswith("macos"):
    app = out / "Model Downloader.app"
    subprocess.run(["ditto", "-c", "-k", "--sequesterRsrc", "--keepParent", str(app),
                    str(out / (name + ".zip"))], check=True)
elif args.platform.startswith("windows"):
    shutil.make_archive(str(out / name), "zip", out, "Model Downloader")
else:
    with tarfile.open(out / (name + ".tar.gz"), "w:gz") as archive:
        archive.add(out / "Model Downloader", arcname="Model Downloader")
