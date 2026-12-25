import importlib.util
from pathlib import Path
import tempfile
import unittest
spec=importlib.util.spec_from_file_location('package',Path(__file__).resolve().parents[1]/'scripts/package.py')
package=importlib.util.module_from_spec(spec)
spec.loader.exec_module(package)
class Safety(unittest.TestCase):
    def test_collision(self):
        with tempfile.TemporaryDirectory() as folder:
            p=Path(folder)/'existing.zip'; p.write_bytes(b'old')
            with self.assertRaises(FileExistsError):
                package.pack(p)
            self.assertEqual(p.read_bytes(),b'old')
    def test_internal(self):
        with self.assertRaises(ValueError):
            package.pack(package.ROOT/'README.md')
    def test_symlink(self):
        with tempfile.TemporaryDirectory() as folder:
            p=Path(folder); (p/'real').mkdir(); (p/'link').symlink_to(p/'real')
            with self.assertRaises(ValueError):
                package.pack(p/'link'/'output.zip')
            self.assertFalse((p/'real'/'output.zip').exists())
if __name__=='__main__': unittest.main()
