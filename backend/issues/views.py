import json
import os
from datetime import datetime
from pathlib import Path
from django.http import JsonResponse, HttpResponseNotAllowed
from django.views.decorators.csrf import csrf_exempt
from django.conf import settings

# Path to the JSON database
ISSUES_FILE = Path(settings.BASE_DIR) / 'issues.json'

ALLOWED_CATEGORIES = [
    'infrastructure',
    'cleanliness',
    'electricity',
    'water',
    'internet',
    'security',
    'academic',
    'other'
]

ALLOWED_STATUSES = [
    'open',
    'in_progress',
    'resolved'
]

def load_issues():
    """Reads and returns the list of issues from issues.json."""
    if not os.path.exists(ISSUES_FILE):
        save_issues([])
        return []
    try:
        with open(ISSUES_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except (json.JSONDecodeError, IOError):
        return []

def save_issues(issues):
    """Writes the list of issues back to issues.json."""
    with open(ISSUES_FILE, 'w', encoding='utf-8') as f:
        json.dump(issues, f, indent=2, ensure_ascii=False)

def get_issue_by_id(issues, issue_id):
    """Returns (index, issue) tuple if found, otherwise (None, None)."""
    try:
        target_id = int(issue_id)
    except (ValueError, TypeError):
        return None, None

    for index, issue in enumerate(issues):
        if issue.get('id') == target_id:
            return index, issue
    return None, None

def api_root(request):
    """Root landing endpoint for backend information and links."""
    return JsonResponse({
        'message': 'Welcome to the CampusFix Backend API',
        'status': 'online',
        'endpoints': {
            'get_all_issues': '/issues',
            'filter_issues': '/issues?status=open&category=infrastructure',
            'create_issue': 'POST /issues',
            'update_issue': 'PUT /issues/<id>',
            'delete_issue': 'DELETE /issues/<id>',
        },
        'frontend_url': 'http://localhost:5173'
    }, status=200)

@csrf_exempt
def auth_login(request):
    """
    POST /auth/login - Simple dummy authentication for demo.
    Accepts any username and password, or matches 'admin'/'password123'.
    Returns a dummy auth session token and user profile.
    """
    if request.method != 'POST':
        return HttpResponseNotAllowed(['POST'])
        
    try:
        data = json.loads(request.body.decode('utf-8'))
    except Exception:
        data = {}

    username = str(data.get('username', '')).strip() or 'admin'
    
    return JsonResponse({
        'token': 'campusfix-auth-session-token',
        'user': {
            'username': username,
            'name': username.capitalize() if username.lower() != 'admin' else 'Campus Administrator',
            'role': 'Staff Admin' if username.lower() == 'admin' else 'Student/Reporter'
        },
        'message': 'Authentication successful'
    }, status=200)

@csrf_exempt
def issues_list_create(request):
    """
    GET /issues - List all issues with optional filtering by status and category.
    POST /issues - Create a new issue.
    """
    if request.method == 'GET':
        issues = load_issues()
        
        status_filter = request.GET.get('status', '').strip().lower()
        category_filter = request.GET.get('category', '').strip().lower()
        
        filtered = issues
        if status_filter:
            filtered = [i for i in filtered if i.get('status', '').lower() == status_filter]
        if category_filter:
            filtered = [i for i in filtered if i.get('category', '').lower() == category_filter]
            
        # Stretch goal: Sort most recent first
        try:
            filtered.sort(key=lambda x: (x.get('created_at', ''), x.get('id', 0)), reverse=True)
        except Exception:
            pass
            
        return JsonResponse(filtered, safe=False, status=200)

    elif request.method == 'POST':
        try:
            data = json.loads(request.body.decode('utf-8'))
        except (json.JSONDecodeError, UnicodeDecodeError):
            return JsonResponse({'error': 'Invalid JSON format'}, status=400)
            
        title = str(data.get('title', '')).strip()
        description = str(data.get('description', '')).strip()
        category = str(data.get('category', '')).strip().lower()
        reported_by = str(data.get('reported_by', '')).strip() or 'anonymous'
        
        if not title:
            return JsonResponse({'error': 'Title is required and cannot be empty'}, status=400)
        if not description:
            return JsonResponse({'error': 'Description is required and cannot be empty'}, status=400)
        if category not in ALLOWED_CATEGORIES:
            return JsonResponse({'error': 'Invalid category'}, status=400)
            
        issues = load_issues()
        
        # Calculate new unique integer ID
        max_id = max([item.get('id', 0) for item in issues], default=0)
        new_id = max_id + 1
        
        new_issue = {
            'id': new_id,
            'title': title,
            'description': description,
            'category': category,
            'status': 'open',
            'reported_by': reported_by,
            'created_at': datetime.now().strftime('%Y-%m-%dT%H:%M:%S')
        }
        
        issues.append(new_issue)
        save_issues(issues)
        
        return JsonResponse(new_issue, status=201)

    return HttpResponseNotAllowed(['GET', 'POST'])

@csrf_exempt
def issue_detail(request, issue_id):
    """
    PUT /issues/<id> - Update an issue's status, title, description, or category.
    DELETE /issues/<id> - Delete an issue.
    """
    issues = load_issues()
    index, issue = get_issue_by_id(issues, issue_id)
    
    if issue is None:
        return JsonResponse({'error': 'Issue not found'}, status=404)
        
    if request.method == 'GET':
        return JsonResponse(issue, status=200)

    elif request.method == 'PUT':
        try:
            data = json.loads(request.body.decode('utf-8'))
        except (json.JSONDecodeError, UnicodeDecodeError):
            return JsonResponse({'error': 'Invalid JSON format'}, status=400)
            
        # Validate status if provided
        if 'status' in data:
            new_status = str(data['status']).strip().lower()
            if new_status not in ALLOWED_STATUSES:
                return JsonResponse({'error': 'Invalid status'}, status=400)
            issue['status'] = new_status
            
        # Validate category if provided
        if 'category' in data:
            new_category = str(data['category']).strip().lower()
            if new_category not in ALLOWED_CATEGORIES:
                return JsonResponse({'error': 'Invalid category'}, status=400)
            issue['category'] = new_category
            
        # Validate title if provided
        if 'title' in data:
            new_title = str(data['title']).strip()
            if not new_title:
                return JsonResponse({'error': 'Title cannot be empty'}, status=400)
            issue['title'] = new_title
            
        # Validate description if provided
        if 'description' in data:
            new_desc = str(data['description']).strip()
            if not new_desc:
                return JsonResponse({'error': 'Description cannot be empty'}, status=400)
            issue['description'] = new_desc
            
        if 'reported_by' in data:
            issue['reported_by'] = str(data['reported_by']).strip() or 'anonymous'
            
        issues[index] = issue
        save_issues(issues)
        
        return JsonResponse(issue, status=200)

    elif request.method == 'DELETE':
        del issues[index]
        save_issues(issues)
        return JsonResponse({'message': 'Issue deleted successfully'}, status=200)

    return HttpResponseNotAllowed(['GET', 'PUT', 'DELETE'])
