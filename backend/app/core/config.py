from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    APP_NAME: str = "IoT Guardian"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True

    DATABASE_URL: str = "sqlite:///./iot_guardian.db"

    SECRET_KEY: str = "iot-guardian-development-secret-key"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    FRONTEND_URL: str = "http://localhost:5173"

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()