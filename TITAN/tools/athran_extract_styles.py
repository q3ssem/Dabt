"""Copy each locked workshop's own inline harness <style> verbatim into ATHRAN/regenesis/styles.
No rule is edited; a header records the source file and its sha256."""
import hashlib,pathlib,re
R=pathlib.Path(__file__).resolve().parents[2];W=R/'ATHRAN_LOCK/workshops';O=R/'ATHRAN/regenesis/styles';O.mkdir(parents=True,exist_ok=True)
for name,src in [('b03-lab.css','B03/03_SOURCE_CODE/lab/index.html'),('b04-lab.css','B04/07_LAB/index.html')]:
    b=(W/src).read_bytes();css=''.join(re.findall(r'<style[^>]*>(.*?)</style>',b.decode(),re.S))
    (O/name).write_text(f'/* verbatim from ATHRAN_LOCK/workshops/{src} sha256 {hashlib.sha256(b).hexdigest()} */\n'+css)
    print(name,len(css))
