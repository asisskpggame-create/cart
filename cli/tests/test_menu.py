import unittest
import test_cli

class Menu08(unittest.TestCase):
    def setUp(self):
        self.fixture = test_cli.CLI59(); self.fixture.setUp(); self.addCleanup(self.fixture.tearDown)
    def test_navigation_and_failure(self):
        p=self.fixture.runcli(inp='9\n2\n1\n0\n8\n1\n0\n0\n')
        for label in ('Invalid option','Operation failed','CLI: 0.8.0','SERVER MAINTENANCE'):
            self.assertIn(label,p.stdout)
    def test_select_older_zip(self):
        f=self.fixture; current=f.install(); old=current.resolve()
        import os
        a=f.home/'updates'/'older.zip'; b=f.home/'updates'/'newer.zip'
        f.archive(a); f.archive(b,True); os.utime(a,(1,1))
        p=f.runcli(inp='1\n4\n2\ny\n0\n0\n')
        self.assertIn('Update: older.zip',p.stdout)
        self.assertNotEqual(current.resolve(),old)
        self.assertTrue(b.exists()); self.assertTrue((a.parent/'applied'/a.name).exists())
    def test_cancel_and_eof(self):
        f=self.fixture; f.runcli(inp='2\n3\nn\n0\n0\n'); f.runcli(inp='1\n3\np\n')
        self.assertFalse((f.home/'current').exists())
