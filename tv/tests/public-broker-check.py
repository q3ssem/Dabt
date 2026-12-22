"""Single harmless MQTT round trip per configured public broker; no load test."""
import asyncio, json, os, ssl, time, uuid
from websockets.asyncio.client import connect
BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt']
def field(s):
    b=s.encode();return len(b).to_bytes(2,'big')+b
def packet(kind,body):
    n=len(body);size=[]
    while True:
        d=n%128;n//=128;size.append(d|(128 if n else 0))
        if not n:break
    return bytes([kind,*size])+body
async def probe(url):
    token=uuid.uuid4().hex;topic='majlis-tv/qa/'+token;data=('qa-'+token).encode()
    start=time.monotonic()
    try:
        async with asyncio.timeout(15):
            async with connect(url,subprotocols=['mqtt'],ssl=ssl.create_default_context(),open_timeout=8,close_timeout=1,ping_interval=None,max_size=65536) as ws:
                await ws.send(packet(0x10,field('MQTT')+bytes([4,2,0,15])+field('mqqa'+token[:16])))
                reply=await ws.recv();assert reply==bytes([32,2,0,0]),'CONNACK'
                await ws.send(packet(0x82,b'\x00\x01'+field(topic)+b'\x00'))
                reply=await ws.recv();assert isinstance(reply,bytes) and reply[:4]==bytes([144,3,0,1]) and reply[4]==0,'SUBACK'
                await ws.send(packet(0x30,field(topic)+data))
                reply=await ws.recv();assert reply==packet(0x30,field(topic)+data),'round trip'
                await ws.send(bytes([224,0]))
        return {'broker':url,'ok':True,'elapsed_ms':round((time.monotonic()-start)*1000)}
    except Exception as exc:
        return {'broker':url,'ok':False,'error':type(exc).__name__+': '+str(exc)[:180]}
async def main():
    results=[]
    for url in BROKERS:
        results.append(await probe(url))
    print(json.dumps(results,indent=2))
    os.makedirs('tests/results/server-check',exist_ok=True)
    with open('tests/results/server-check/public-mqtt.json','w') as f:json.dump(results,f,indent=2)
    if not all(x['ok'] for x in results):raise SystemExit(1)
asyncio.run(main())
