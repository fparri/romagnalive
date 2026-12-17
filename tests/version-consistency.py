from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
gradle=(root/"android/app/build.gradle").read_text()
version=re.search(r"versionName '([^']+)'",gradle).group(1)
code=int(re.search(r"versionCode (\d+)",gradle).group(1))
assert code>=19 and "rc." in version
assert f"const APP_VERSION = '{version}';" in (root/"web/src/version.php").read_text()
assert "CURLOPT_USERAGENT=>'RomagnaLive/'.APP_VERSION" in (root/"web/src/core.php").read_text()
assert 'RomagnaLive/"+BuildConfig.VERSION_NAME+" (Android)' in (root/"android/app/src/main/java/it/romagnalive/app/RouteMapView.java").read_text()
for path in ["web/app.html","web/sw.js",".github/workflows/build.yml"]:
    data=(root/path).read_text()
    assert version in data,path
    assert "rc.10" not in data,path
print("central version consistency: 6 checks OK")
