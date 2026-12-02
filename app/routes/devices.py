import os
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Device
from app.schemas import DeviceRead


router = APIRouter(prefix="/devices", tags=["devices"])
DEFAULT_PAGE_SIZE = int(os.getenv("DEFAULT_PAGE_SIZE", "20"))


@router.get("", response_model=list[DeviceRead])
def list_devices(
    status: Literal["online", "offline"] | None = None,
    device_type: str | None = None,
    search: str | None = None,
    limit: Annotated[int | None, Query(ge=1, le=100)] = None,
    offset: Annotated[int, Query(ge=0)] = 0,
    db: Session = Depends(get_db),
) -> list[Device]:
    statement = select(Device)
    if status is not None:
        statement = statement.where(Device.status == status)
    if device_type is not None:
        statement = statement.where(Device.device_type == device_type)
    if search:
        pattern = f"%{search}%"
        statement = statement.where(
            or_(Device.name.ilike(pattern), Device.ip_address.ilike(pattern))
        )

    statement = statement.order_by(Device.device_id)
    page_size = limit
    if page_size is None and offset > 0:
        page_size = DEFAULT_PAGE_SIZE
    if page_size is not None:
        statement = statement.offset(offset).limit(page_size)

    return list(db.scalars(statement).all())
