import unittest, tempfile, pathlib, shutil, os, subprocess, hashlib, json
ROOT=pathlib.Path(__file__).resolve().parents[2]
class Acceptance60(unittest.TestCase):
    def test_reports_success_and_migration_mismatch(self):
        with tempfile.TemporaryDirectory() as temp:
            p=pathlib.Path(temp); (p/'scripts').mkdir(); (p/'bin').mkdir()
            shutil.copy(ROOT/'scripts/acceptance.sh',p/'scripts')
            shutil.copytree(ROOT/'drizzle',p/'drizzle')
            (p/'.env.production').write_text('APP_URL=https://test.example.org\nPOSTGRES_PASSWORD=dummy\n')
            journal=json.loads((p/'drizzle/meta/_journal.json').read_text())['entries']
            hashes='\n'.join(hashlib.sha256((p/'drizzle'/f"{e['tag']}.sql").read_bytes()).hexdigest() for e in journal)
            docker=p/'bin/docker'
            docker.write_text('''#!/bin/bash
case "$*" in
  *"port app 3000"*) echo 127.0.0.1:3000;;
  *"SELECT hash"*) printf '%s\\n' "$MIGRATIONS";;
  *"test -r"*) exit 1;;
esac
''')
            curl=p/'bin/curl'
            curl.write_text('''#!/bin/bash
case "$*" in
  *"__acceptance_missing__"*) printf 404;;
  *"/api/v1/ready"*) printf '{"success":true,"data":{"database":"ok"}}';;
  *"/assets/"*) printf javascript;;
  *) printf '<html><script src="/assets/main-abc.js"></script></html>';;
esac
''')
            for x in (docker,curl): x.chmod(0o755)
            env={**os.environ,'PATH':str(p/'bin')+':'+os.environ['PATH'],'MIGRATIONS':hashes}
            cmd=['bash',str(p/'scripts/acceptance.sh'),'--local-only']
            success=subprocess.run(cmd,env=env,capture_output=True,text=True)
            self.assertEqual(success.returncode,0,success.stdout+success.stderr)
            self.assertIn('[PASS] Migration journal matches',success.stdout)
            self.assertIn('[PENDING] Public HTTPS',success.stdout)
            failure=subprocess.run(cmd,env={**env,'MIGRATIONS':'wrong'},capture_output=True,text=True)
            self.assertEqual(failure.returncode,1,failure.stdout+failure.stderr)
            self.assertIn('[FAIL] Migration journal matches',failure.stdout)
if __name__=='__main__': unittest.main(verbosity=2)
