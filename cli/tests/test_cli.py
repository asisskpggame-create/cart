"""Step 59 targeted Bash/installer regressions; Docker/HTTP are deliberately mocked."""
import os, pathlib, tempfile, subprocess, zipfile, stat, fcntl, shutil, unittest
ROOT=pathlib.Path(__file__).resolve().parents[2]
CLI=ROOT/'cli/eyvan'
class CLI59(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.base=pathlib.Path(self.temp.name)
        self.home=self.base/'eyvan'
        self.bin=self.base/'bin'; self.bin.mkdir()
        self.env={**os.environ,'PATH':str(self.bin)+':'+os.environ['PATH'],'EYVAN_HOME':str(self.home),'TRACE':str(self.base/'trace')}
        for name, body in {
            'docker':'printf "%s\\n" "$*" >> "$TRACE"; exit 0',
            'curl':'printf "%s" \'{"success":true,"data":{"database":"ok"}}\'',
        }.items():
            f=self.bin/name; f.write_text('#!/bin/bash\n'+body+'\n');f.chmod(0o755)
    def tearDown(self): self.temp.cleanup()
    def runcli(self,*args,ok=True,inp=None):
        p=subprocess.run([str(CLI),*args],env=self.env,input=inp,text=True,capture_output=True,timeout=20)
        self.assertEqual(p.returncode==0,ok,p.stdout+p.stderr)
        return p
    def archive(self,path,fail=False):
        with zipfile.ZipFile(path,'w') as z:
            z.writestr('compose.production.yml','services: {}\n')
            z.writestr('package.json','{\n "version": "0.4.0"\n}')
            z.writestr('.env.production.example','POSTGRES_PASSWORD=\nAPP_URL=https://invitation.example.com\n')
            z.writestr('src/server/modules/health/readiness.ts','// fixture\n')
            z.writestr('scripts/deploy.sh','#!/bin/bash\n'+('exit 1\n' if fail else 'exit 0\n'))
            z.writestr('scripts/backup.sh', '''#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
out="backups/$(date -u +%Y%m%dT%H%M%SZ)-$$"
mkdir "$out"
printf fake > "$out/db.dump"
tar -czf "$out/uploads.tar.gz" --files-from /dev/null
(cd "$out"; sha256sum db.dump uploads.tar.gz > SHA256SUMS)
printf 'Backup: %s\\n' "$out"
''')
            z.write(ROOT/'scripts/verify-backup.sh','scripts/verify-backup.sh')
    def install(self):
        self.runcli('configure','invite.test.example.org')
        arc=self.base/'fixture.zip'; self.archive(arc); self.runcli('install',str(arc))
        return self.home/'current'
    def test_setup_permissions_menu_and_lock(self):
        self.runcli('configure','invite.test.example.org')
        env=self.home/'shared/.env.production'
        self.assertEqual(stat.S_IMODE(env.stat().st_mode),0o600)
        self.assertRegex(env.read_text(),r'POSTGRES_PASSWORD=[a-f0-9]{64}')
        self.runcli('configure','bad;domain',ok=False)
        self.assertIn('INVITATION SERVER',self.runcli(inp='0\n').stdout)
        with open(self.home/'.operation.lock','w') as f:
            fcntl.flock(f,fcntl.LOCK_EX|fcntl.LOCK_NB)
            self.assertIn('another Eyvan operation',self.runcli('configure','invite.example.org',ok=False).stderr)
    def test_zip_traversal_and_symlink(self):
        for name,mode in [('../escaped',stat.S_IFREG),('unsafe',stat.S_IFLNK)]:
            p=self.base/'bad.zip'
            with zipfile.ZipFile(p,'w') as z:
                i=zipfile.ZipInfo(name);i.create_system=3;i.external_attr=(mode|0o777)<<16;z.writestr(i,'/etc/passwd')
            self.runcli('install',str(p),ok=False)
            self.assertFalse((self.base/'escaped').exists())
    def test_install_update_failure_rollback_and_backup(self):
        current=self.install(); old=current.resolve()
        self.runcli('status');self.runcli('backup')
        self.assertEqual(len(list((self.home/'backups').iterdir())),1)
        p=self.home/'updates'/'new.zip'; self.archive(p)
        self.runcli('update')
        new=current.resolve(); self.assertNotEqual(old,new)
        self.assertEqual((self.home/'previous').resolve(),old)
        bad=self.home/'updates'/'bad.zip'; self.archive(bad,True)
        self.runcli('update',ok=False)
        self.assertEqual(current.resolve(),new)
        bad.unlink()
        self.runcli('rollback','-y')
        self.assertEqual(current.resolve(),old)
        self.runcli('prune-backups','1',inp='y\n')
        self.assertEqual(len(list((self.home/'backups').iterdir())),1)
    def test_status_rejects_bad_readiness(self):
        self.install()
        f=self.bin/'curl'; f.write_text('#!/bin/bash\nprintf \'{"success":true,"data":{"database":"unavailable"}}\'\n')
        self.runcli('status',ok=False)
if __name__=='__main__': unittest.main(verbosity=2)
