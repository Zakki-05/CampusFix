import os
import sys
import json
from pathlib import Path

# Setup Django environment
sys.path.insert(0, str(Path(__file__).resolve().parent))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'campusfix.settings')

import django
django.setup()

from django.test import RequestFactory
from issues.views import issues_list_create, issue_detail, load_issues, save_issues

def run_tests():
    factory = RequestFactory()
    
    print("=== STARTING BACKEND TEST SUITE ===")
    
    # 1. Test Seed Data GET
    req = factory.get('/issues')
    res = issues_list_create(req)
    assert res.status_code == 200, f"Expected 200, got {res.status_code}"
    data = json.loads(res.content)
    print(f"[PASS] GET /issues returned {len(data)} issues.")
    assert len(data) >= 1, "Expected at least 1 issue in initial seed"
    
    # 2. Test Filters
    req = factory.get('/issues?status=open')
    res = issues_list_create(req)
    data = json.loads(res.content)
    assert all(i['status'] == 'open' for i in data), "Filter by status failed"
    print(f"[PASS] GET /issues?status=open returned {len(data)} open issues.")
    
    req = factory.get('/issues?category=water')
    res = issues_list_create(req)
    data = json.loads(res.content)
    assert all(i['category'] == 'water' for i in data), "Filter by category failed"
    print(f"[PASS] GET /issues?category=water returned {len(data)} water issues.")

    # 3. Test POST /issues Valid
    new_issue_payload = {
        "title": "Broken elevator in Tower B",
        "description": "Elevator stuck on 3rd floor with warning beeps.",
        "category": "infrastructure",
        "reported_by": "Alex"
    }
    req = factory.post(
        '/issues',
        data=json.dumps(new_issue_payload),
        content_type='application/json'
    )
    res = issues_list_create(req)
    assert res.status_code == 201, f"Expected 201, got {res.status_code}"
    created_issue = json.loads(res.content)
    created_id = created_issue['id']
    print(f"[PASS] POST /issues successfully created issue ID #{created_id}.")
    assert created_issue['title'] == new_issue_payload['title']
    assert created_issue['status'] == 'open'
    assert created_issue['reported_by'] == 'Alex'
    assert 'created_at' in created_issue

    # 4. Test POST /issues Validation
    # Invalid category
    req = factory.post(
        '/issues',
        data=json.dumps({"title": "Test", "description": "Test", "category": "invalid_cat"}),
        content_type='application/json'
    )
    res = issues_list_create(req)
    assert res.status_code == 400, f"Expected 400 for invalid category, got {res.status_code}"
    print("[PASS] POST /issues rejected invalid category with 400.")

    # Empty title
    req = factory.post(
        '/issues',
        data=json.dumps({"title": "   ", "description": "Test", "category": "infrastructure"}),
        content_type='application/json'
    )
    res = issues_list_create(req)
    assert res.status_code == 400, f"Expected 400 for empty title, got {res.status_code}"
    print("[PASS] POST /issues rejected empty title with 400.")

    # 5. Test PUT /issues/<id>
    update_payload = {"status": "in_progress"}
    req = factory.put(
        f'/issues/{created_id}',
        data=json.dumps(update_payload),
        content_type='application/json'
    )
    res = issue_detail(req, issue_id=created_id)
    assert res.status_code == 200, f"Expected 200, got {res.status_code}"
    updated_issue = json.loads(res.content)
    assert updated_issue['status'] == 'in_progress'
    print(f"[PASS] PUT /issues/{created_id} updated status to in_progress.")

    # Test PUT invalid status
    req = factory.put(
        f'/issues/{created_id}',
        data=json.dumps({"status": "invalid_status"}),
        content_type='application/json'
    )
    res = issue_detail(req, issue_id=created_id)
    assert res.status_code == 400
    print("[PASS] PUT /issues rejected invalid status with 400.")

    # 6. Test DELETE /issues/<id>
    req = factory.delete(f'/issues/{created_id}')
    res = issue_detail(req, issue_id=created_id)
    assert res.status_code == 200, f"Expected 200, got {res.status_code}"
    print(f"[PASS] DELETE /issues/{created_id} succeeded.")

    # 7. Test 404 on deleted issue
    req = factory.get(f'/issues/{created_id}')
    res = issue_detail(req, issue_id=created_id)
    assert res.status_code == 404, f"Expected 404, got {res.status_code}"
    print("[PASS] Accessing deleted issue correctly returns 404.")

    print("\n=== ALL BACKEND TESTS PASSED SUCCESSFULLY! ===")

if __name__ == '__main__':
    run_tests()
