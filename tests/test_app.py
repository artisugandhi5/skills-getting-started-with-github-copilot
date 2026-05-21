import pytest
from fastapi.testclient import TestClient

# Arrange: Import the FastAPI app
from src.app import app

client = TestClient(app)

def test_get_activities():
    # Arrange: (No special setup needed for this test)
    
    # Act: Call the /activities endpoint
    response = client.get("/activities")
    
    # Assert: Check response status and structure
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, dict)
    assert all(isinstance(v, dict) for v in data.values())

# More tests can be added here following the AAA pattern
