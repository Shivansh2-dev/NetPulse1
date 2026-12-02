import pytest

from tests.conftest import add_devices


def test_list_returns_all_matching_devices_sorted_by_id(client):
    add_devices(client)

    response = client.get("/devices")

    assert response.status_code == 200
    devices = response.json()
    assert isinstance(devices, list)
    assert [device["device_id"] for device in devices] == [
        "device-000",
        "device-001",
        "device-002",
    ]


def test_filters_and_paginates_devices(client):
    add_devices(client, count=6)

    response = client.get(
        "/devices", params={"status": "online", "device_type": "router", "limit": 1, "offset": 1}
    )

    assert response.status_code == 200
    assert [device["device_id"] for device in response.json()] == ["device-002"]


def test_search_matches_device_name(client):
    add_devices(client)

    response = client.get("/devices", params={"search": "Device-1"})

    assert [device["name"] for device in response.json()] == ["Device-1"]


def test_offset_without_limit_uses_default_page_size(client):
    add_devices(client, count=25)

    response = client.get("/devices", params={"offset": 1})

    assert response.status_code == 200
    assert len(response.json()) == 20
    assert response.json()[0]["device_id"] == "device-001"


@pytest.mark.parametrize(
    "params",
    [
        {"limit": 0},
        {"limit": 101},
        {"offset": -1},
    ],
)
def test_invalid_pagination_returns_422(client, params):
    assert client.get("/devices", params=params).status_code == 422


def test_request_id_is_preserved_or_generated(client):
    provided = client.get("/devices", headers={"X-Request-ID": "capstone-check"})
    generated = client.get("/devices")

    assert provided.headers["X-Request-ID"] == "capstone-check"
    assert generated.headers["X-Request-ID"]
