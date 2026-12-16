import json, sys, time, urllib.request, os
lines = json.load(open(sys.argv[1])); out = sys.argv[2]; voice = sys.argv[3]
for key, text in lines.items():
    path = f'{out}/{key}.mp3'
    if os.path.exists(path) and os.path.getsize(path) > 1000: continue
    body = json.dumps({"text": text, "model_id": "eleven_multilingual_v2", "language_code": "id",
                       "voice_settings": {"stability": 0.55, "similarity_boost": 0.8, "style": 0.35, "speed": 0.9}}).encode()
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_96',
                                 data=body, headers={"Content-Type": "application/json", "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "")})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=60) as r: open(path, 'wb').write(r.read())
            print('ok', key, os.path.getsize(path)); break
        except urllib.error.HTTPError as e:
            print("HTTP", e.code, key, e.read()[:200]); break
    time.sleep(0.4)
