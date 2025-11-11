import routeros_api
import os
from dotenv import load_dotenv

load_dotenv()

def get_mikrotik_data():
    try:
        connection = routeros_api.RouterOsApiPool(
            host=os.getenv("MIKROTIK_IP"),
            username=os.getenv("MIKROTIK_USER"),
            password=os.getenv("MIKROTIK_PASS"),
            port=8728,
            plaintext_login=True
        )
        api = connection.get_api()

        # Ресурсы
        resource = api.get_resource('/system/resource').get()[0]
        interfaces = api.get_resource('/interface').get()

        connection.disconnect()

        # Активные интерфейсы (ether, pppoe)
        active = [
            i for i in interfaces
            if i.get('running') == 'true' and i.get('type') in ['ether', 'pppoe-out']
        ][:3]

        return {
            "board": resource.get('board-name', 'Unknown'),
            "uptime": resource.get('uptime', 'N/A'),
            "cpu_load": int(resource.get('cpu-load', 0)),
            "free_memory_mb": round(int(resource.get('free-memory', 0)) / 1024 / 1024),
            "total_memory_mb": round(int(resource.get('total-memory', 0)) / 1024 / 1024),
            "interfaces": [
                {
                    "name": i['name'],
                    "rx_mb": round(int(i.get('rx-byte', 0)) / 1024 / 1024),
                    "tx_mb": round(int(i.get('tx-byte', 0)) / 1024 / 1024)
                } for i in active
            ]
        }
    except Exception as e:
        return {"error": str(e)}