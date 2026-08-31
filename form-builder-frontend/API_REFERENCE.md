# Form Builder API Reference

**Version:** 1.0.1  
**Base URLs:**
- Form API: `http://localhost:3000`
- Analytics API: `http://localhost:4000`

---

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [API Endpoints](#api-endpoints)
4. [Analytics System](#analytics-system)
5. [Complete Examples](#complete-examples)
6. [Error Codes](#error-codes)
7. [Rate Limiting](#rate-limiting)
8. [Best Practices](#best-practices)

---

## Overview

The Form Builder API provides RESTful endpoints for retrieving published forms, submitting form data, and tracking analytics. You can use these endpoints directly without the SDK from any programming language or platform.

### Base URLs

| Service | URL | Purpose |
|---------|-----|---------|
| Form API | `http://localhost:3000` | Form retrieval |
| Analytics API | `http://localhost:4000` | Analytics and submissions |

### API Features

- ✅ **RESTful Design**: Standard HTTP methods (GET, POST)
- ✅ **JSON Format**: All requests and responses use JSON
- ✅ **CORS Enabled**: Can be called from web browsers
- ✅ **Error Handling**: Standardized error responses
- ✅ **No Authentication**: Public endpoints for published forms

---

## Authentication

Currently, the API endpoints for published forms do not require authentication. Forms are publicly accessible once published to an environment.

### Environment Header

The only required header for form retrieval is the `environment` header:

```http
environment: production
```

Valid environment values:
- `production`
- `development`
- `staging`
- Any environment name declared on the form's project connection

---

## API Endpoints

### 1. Get Published Form

Retrieve a published form by project key and Form ID.

#### Endpoint

```
GET /publish/:projectKey/:formId
```

The same handler is also mounted at `/embed`, so `GET /embed/:projectKey/:formId` is an
equivalent route.

#### Parameters

| Parameter | Type | Location | Required | Description |
|-----------|------|----------|----------|-------------|
| `projectKey` | string | Path | Yes | Project key from the form's project connection |
| `formId` | string | Path | Yes | Form unique identifier |
| `environment` | string | Header | Yes | Environment name |

#### Request Example

**cURL:**

```bash
curl -X GET "http://localhost:3000/publish/proj-1a2b3c4d5e/form-contact-us" \
  -H "environment: production"
```

**JavaScript (Fetch):**

```javascript
const projectKey = 'proj-1a2b3c4d5e';
const formId = 'form-contact-us';
const environment = 'production';

const response = await fetch(
  `http://localhost:3000/publish/${projectKey}/${formId}`,
  {
    method: 'GET',
    headers: {
      'environment': environment
    }
  }
);

const formData = await response.json();
console.log('Form:', formData);
```

**Python:**

```python
import requests

project_key = 'proj-1a2b3c4d5e'
form_id = 'form-contact-us'
environment = 'production'

response = requests.get(
    f'http://localhost:3000/publish/{project_key}/{form_id}',
    headers={'environment': environment}
)

form_data = response.json()
print('Form:', form_data)
```

**PHP:**

```php
<?php
$projectKey = 'proj-1a2b3c4d5e';
$formId = 'form-contact-us';
$environment = 'production';

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, "http://localhost:3000/publish/$projectKey/$formId");
curl_setopt($ch, CURLOPT_HTTPHEADER, array("environment: $environment"));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);
$formData = json_decode($response, true);

print_r($formData);
curl_close($ch);
?>
```

#### Response Format

**Success Response (200 OK):**

```json
{
  "uid": "pub-abc123xyz",
  "form": {
    "uid": "form-contact-us",
    "title": "Contact Us Form",
    "description": "Get in touch with our team",
    "type": "single",
    "analytics": true,
    "advanced_analytics": true
  },
  "project": {
    "project_name": "My Application",
    "project_key": "proj-1a2b3c4d5e",
    "access_token": "tok-xxxxxxxx",
    "region": "us"
  },
  "pages": [
    {
      "id": "page-1",
      "title": "Contact Information",
      "components": [
        {
          "id": "firstName",
          "label": "First Name",
          "htmlElement": "input",
          "type": "text",
          "required": true,
          "placeholder": "Enter your first name",
          "validationRegex": "^[a-zA-Z]+$",
          "helpText": "Please enter your first name",
          "errorText": "Only letters are allowed"
        },
        {
          "id": "email",
          "label": "Email Address",
          "htmlElement": "input",
          "type": "email",
          "required": true,
          "placeholder": "your.email@example.com",
          "validationRegex": "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$"
        },
        {
          "id": "message",
          "label": "Message",
          "htmlElement": "textarea",
          "type": "textarea",
          "required": true,
          "rows": 5,
          "placeholder": "Type your message here..."
        }
      ]
    }
  ],
  "environment_uid": "production",
  "created_at": "2025-11-10T08:30:00.000Z"
}
```

The `project` object is copied from the form's project connection when the form is
published, and includes the stored `access_token`. `environment_uid` is the environment
name the form was published to.

#### Component Types

Common component types you'll receive:

| htmlElement | type | Description |
|-------------|------|-------------|
| `input` | `text` | Text input field |
| `input` | `email` | Email input field |
| `input` | `password` | Password input field |
| `input` | `number` | Number input field |
| `input` | `phone` | Phone number input |
| `input` | `url` | URL input field |
| `textarea` | `textarea` | Multi-line text area |
| `input` | `checkbox` | Checkbox |
| `button` | `submit` | Submit button |
| `button` | `button` | Regular button |

#### Error Responses

**404 Not Found:**

```json
{
  "error": "Form not found",
  "message": "The requested form does not exist or is not published",
  "statusCode": 404
}
```

**400 Bad Request:**

```json
{
  "error": "Validation Error",
  "message": "Environment header is required",
  "statusCode": 400
}
```

**500 Internal Server Error:**

```json
{
  "error": "Internal Server Error",
  "message": "An unexpected error occurred",
  "statusCode": 500
}
```

---

### 2. Submit Form Data

Submit form data to the analytics endpoint with tracking metadata.

#### Endpoint

```
POST /api/submissions/submit
```

#### Headers

```http
Content-Type: application/json
```

#### Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `formId` | string | Yes | Form unique identifier |
| `formTitle` | string | Yes | Form title |
| `submittedData` | object | Yes | User-filled form data |
| `timestamp` | string | Yes | ISO 8601 timestamp |
| `userId` | string | No | User identifier (IP address) |
| `completionTime` | number | No | Time to complete (seconds) |

#### Request Example

**cURL:**

```bash
curl -X POST "http://localhost:4000/api/submissions/submit" \
  -H "Content-Type: application/json" \
  -d '{
    "formId": "form-contact-us",
    "formTitle": "Contact Us Form",
    "submittedData": {
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "phone": "+1 555-123-4567",
      "message": "I would like more information"
    },
    "timestamp": "2025-11-12T14:30:00.000Z",
    "userId": "192.168.1.100",
    "completionTime": 45
  }'
```

**JavaScript (Fetch):**

```javascript
const submissionData = {
  formId: 'form-contact-us',
  formTitle: 'Contact Us Form',
  submittedData: {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    phone: '+1 555-123-4567',
    message: 'I would like more information'
  },
  timestamp: new Date().toISOString(),
  userId: '192.168.1.100',
  completionTime: 45
};

const response = await fetch(
  'http://localhost:4000/api/submissions/submit',
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(submissionData)
  }
);

const result = await response.json();
console.log('Submission result:', result);
```

**Python:**

```python
import requests
from datetime import datetime

submission_data = {
    'formId': 'form-contact-us',
    'formTitle': 'Contact Us Form',
    'submittedData': {
        'firstName': 'John',
        'lastName': 'Doe',
        'email': 'john@example.com',
        'phone': '+1 555-123-4567',
        'message': 'I would like more information'
    },
    'timestamp': datetime.utcnow().isoformat() + 'Z',
    'userId': '192.168.1.100',
    'completionTime': 45
}

response = requests.post(
    'http://localhost:4000/api/submissions/submit',
    json=submission_data,
    headers={'Content-Type': 'application/json'}
)

result = response.json()
print('Submission result:', result)
```

**PHP:**

```php
<?php
$submissionData = array(
    'formId' => 'form-contact-us',
    'formTitle' => 'Contact Us Form',
    'submittedData' => array(
        'firstName' => 'John',
        'lastName' => 'Doe',
        'email' => 'john@example.com',
        'phone' => '+1 555-123-4567',
        'message' => 'I would like more information'
    ),
    'timestamp' => gmdate('Y-m-d\TH:i:s\Z'),
    'userId' => '192.168.1.100',
    'completionTime' => 45
);

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, 'http://localhost:4000/api/submissions/submit');
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($submissionData));
curl_setopt($ch, CURLOPT_HTTPHEADER, array('Content-Type: application/json'));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);
$result = json_decode($response, true);

print_r($result);
curl_close($ch);
?>
```

#### Response Format

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Form submitted successfully",
  "submissionId": "sub-abc123xyz789",
  "data": {
    "formId": "form-contact-us",
    "formTitle": "Contact Us Form",
    "submittedData": {
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com"
    },
    "timestamp": "2025-11-12T14:30:00.000Z",
    "userId": "192.168.1.100",
    "completionTime": 45
  }
}
```

**Error Response (400 Bad Request):**

```json
{
  "success": false,
  "message": "Invalid submission data",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

---

### 3. Track Field Analytics (Advanced)

Track individual field interactions for advanced analytics.

#### Endpoint

```
POST /api/analytics/track
```

#### Headers

```http
Content-Type: application/json
```

#### Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `eventType` | string | Yes | Event type: `focus`, `blur`, or `change` |
| `fieldId` | string | Yes | Field unique identifier |
| `fieldLabel` | string | Yes | Field display label |
| `value` | any | No | Field value (for change events) |
| `formId` | string | Yes | Form unique identifier |
| `timestamp` | string | Yes | ISO 8601 timestamp |

#### Event Types

| Event | Description | When to Track |
|-------|-------------|---------------|
| `focus` | User focuses on field | Field receives focus |
| `blur` | User leaves field | Field loses focus |
| `change` | Field value changes | User types/selects value |

#### Request Examples

**Track Focus Event:**

```bash
curl -X POST "http://localhost:4000/api/analytics/track" \
  -H "Content-Type: application/json" \
  -d '{
    "eventType": "focus",
    "fieldId": "email",
    "fieldLabel": "Email Address",
    "value": null,
    "formId": "form-contact-us",
    "timestamp": "2025-11-12T14:25:30.123Z"
  }'
```

**Track Change Event:**

```bash
curl -X POST "http://localhost:4000/api/analytics/track" \
  -H "Content-Type: application/json" \
  -d '{
    "eventType": "change",
    "fieldId": "email",
    "fieldLabel": "Email Address",
    "value": "user@example.com",
    "formId": "form-contact-us",
    "timestamp": "2025-11-12T14:25:35.456Z"
  }'
```

**Track Blur Event:**

```bash
curl -X POST "http://localhost:4000/api/analytics/track" \
  -H "Content-Type: application/json" \
  -d '{
    "eventType": "blur",
    "fieldId": "email",
    "fieldLabel": "Email Address",
    "value": null,
    "formId": "form-contact-us",
    "timestamp": "2025-11-12T14:25:40.789Z"
  }'
```

**JavaScript Example:**

```javascript
// Track field focus
async function trackFocus(fieldId, fieldLabel, formId) {
  await fetch('http://localhost:4000/api/analytics/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      eventType: 'focus',
      fieldId: fieldId,
      fieldLabel: fieldLabel,
      value: null,
      formId: formId,
      timestamp: new Date().toISOString()
    })
  });
}

// Track field change
async function trackChange(fieldId, fieldLabel, value, formId) {
  await fetch('http://localhost:4000/api/analytics/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      eventType: 'change',
      fieldId: fieldId,
      fieldLabel: fieldLabel,
      value: value,
      formId: formId,
      timestamp: new Date().toISOString()
    })
  });
}

// Track field blur
async function trackBlur(fieldId, fieldLabel, formId) {
  await fetch('http://localhost:4000/api/analytics/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      eventType: 'blur',
      fieldId: fieldId,
      fieldLabel: fieldLabel,
      value: null,
      formId: formId,
      timestamp: new Date().toISOString()
    })
  });
}

// Usage in HTML
document.getElementById('email').addEventListener('focus', () => {
  trackFocus('email', 'Email Address', 'form-contact-us');
});

document.getElementById('email').addEventListener('input', (e) => {
  trackChange('email', 'Email Address', e.target.value, 'form-contact-us');
});

document.getElementById('email').addEventListener('blur', () => {
  trackBlur('email', 'Email Address', 'form-contact-us');
});
```

#### Response Format

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Analytics event tracked successfully"
}
```

---

## Analytics System

### Overview

The API provides two levels of analytics:

| Level | Description | Activation | Endpoints Used |
|-------|-------------|------------|----------------|
| **Basic Analytics** | Form-level tracking | `form.analytics = true` | `/api/submissions/submit` |
| **Advanced Analytics** | Field-level tracking | `form.advanced_analytics = true` | `/api/analytics/track` + `/api/submissions/submit` |

### Basic Analytics

Tracks overall form submission metrics.

#### What Gets Tracked

- Form submission timestamp
- User identifier (IP address)
- Form completion time
- All submitted form data

#### Implementation Flow

```
1. Record start time when form is displayed
2. User fills form
3. User submits form
4. Calculate completion time
5. Get user IP address
6. POST to /api/submissions/submit
```

#### Complete Example

```javascript
// 1. Start timer when form loads
const startTime = Date.now();

// 2. Get user IP address
async function getUserIp() {
  try {
    const response = await fetch('https://api.ipify.org?format=json');
    const data = await response.json();
    return data.ip;
  } catch {
    return 'unknown';
  }
}

// 3. On form submit
async function handleSubmit(event) {
  event.preventDefault();
  
  // Calculate completion time
  const completionTime = Math.round((Date.now() - startTime) / 1000);
  
  // Get user IP
  const userId = await getUserIp();
  
  // Collect form data
  const formData = new FormData(event.target);
  const submittedData = Object.fromEntries(formData.entries());
  
  // Submit with analytics
  const response = await fetch('http://localhost:4000/api/submissions/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      formId: 'form-contact-us',
      formTitle: 'Contact Us Form',
      submittedData: submittedData,
      timestamp: new Date().toISOString(),
      userId: userId,
      completionTime: completionTime
    })
  });
  
  const result = await response.json();
  console.log('Submitted!', result);
}
```

### Advanced Analytics

Tracks detailed field-level interactions in real-time.

#### What Gets Tracked

For each form field:
- When user focuses on field (focus event)
- When user leaves field (blur event)
- When user changes value (change event)
- Timestamps for all events
- Field values (for change events)

#### Implementation Flow

```
1. Load form from API
2. Check if advanced_analytics = true
3. Attach event listeners to all fields
4. On focus → POST to /api/analytics/track
5. On change → POST to /api/analytics/track
6. On blur → POST to /api/analytics/track
7. On submit → POST to /api/submissions/submit
```

#### Complete Example

```html
<!DOCTYPE html>
<html>
<head>
  <title>Form with Advanced Analytics</title>
</head>
<body>
  <form id="contactForm">
    <input type="text" id="firstName" name="firstName" placeholder="First Name">
    <input type="email" id="email" name="email" placeholder="Email">
    <textarea id="message" name="message" placeholder="Message"></textarea>
    <button type="submit">Submit</button>
  </form>

  <script>
    const ANALYTICS_API = 'http://localhost:4000/api/analytics/track';
    const SUBMIT_API = 'http://localhost:4000/api/submissions/submit';
    const FORM_ID = 'form-contact-us';
    
    const startTime = Date.now();
    
    // Track analytics event
    async function trackEvent(eventType, fieldId, fieldLabel, value = null) {
      try {
        await fetch(ANALYTICS_API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            eventType: eventType,
            fieldId: fieldId,
            fieldLabel: fieldLabel,
            value: value,
            formId: FORM_ID,
            timestamp: new Date().toISOString()
          })
        });
        console.log(`✅ Tracked ${eventType} on ${fieldLabel}`);
      } catch (error) {
        console.error('Analytics error:', error);
      }
    }
    
    // Attach analytics to all input fields
    const fields = [
      { id: 'firstName', label: 'First Name' },
      { id: 'email', label: 'Email Address' },
      { id: 'message', label: 'Message' }
    ];
    
    fields.forEach(field => {
      const element = document.getElementById(field.id);
      
      // Focus event
      element.addEventListener('focus', () => {
        trackEvent('focus', field.id, field.label);
      });
      
      // Change event
      element.addEventListener('input', (e) => {
        trackEvent('change', field.id, field.label, e.target.value);
      });
      
      // Blur event
      element.addEventListener('blur', () => {
        trackEvent('blur', field.id, field.label);
      });
    });
    
    // Handle form submission
    document.getElementById('contactForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const completionTime = Math.round((Date.now() - startTime) / 1000);
      
      // Get user IP
      const ipResponse = await fetch('https://api.ipify.org?format=json');
      const { ip } = await ipResponse.json();
      
      // Collect form data
      const formData = new FormData(e.target);
      const submittedData = Object.fromEntries(formData.entries());
      
      // Submit form
      const response = await fetch(SUBMIT_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formId: FORM_ID,
          formTitle: 'Contact Us Form',
          submittedData: submittedData,
          timestamp: new Date().toISOString(),
          userId: ip,
          completionTime: completionTime
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        alert('Form submitted successfully!');
        console.log('Completion time:', completionTime, 'seconds');
      }
    });
  </script>
</body>
</html>
```

---

## Complete Examples

### Example 1: Python CLI Form Submission

```python
#!/usr/bin/env python3
import requests
import time
from datetime import datetime

# Configuration
FORM_API = 'http://localhost:3000'
ANALYTICS_API = 'http://localhost:4000'
PROJECT_KEY = 'proj-1a2b3c4d5e'
FORM_ID = 'form-contact-us'
ENVIRONMENT = 'production'

def get_user_ip():
    """Get user's IP address"""
    try:
        response = requests.get('https://api.ipify.org?format=json')
        return response.json()['ip']
    except:
        return 'unknown'

def fetch_form():
    """Fetch published form"""
    url = f'{FORM_API}/publish/{PROJECT_KEY}/{FORM_ID}'
    headers = {'environment': ENVIRONMENT}
    
    response = requests.get(url, headers=headers)
    
    if response.status_code == 200:
        return response.json()
    else:
        print(f'Error: {response.status_code}')
        return None

def submit_form(form_data, user_data, completion_time, user_ip):
    """Submit form with analytics"""
    url = f'{ANALYTICS_API}/api/submissions/submit'
    
    payload = {
        'formId': form_data['form']['uid'],
        'formTitle': form_data['form']['title'],
        'submittedData': user_data,
        'timestamp': datetime.utcnow().isoformat() + 'Z',
        'userId': user_ip,
        'completionTime': completion_time
    }
    
    response = requests.post(url, json=payload)
    return response.json()

def main():
    print('📝 Form Submission Demo\n')
    
    # Fetch form
    print('Fetching form...')
    form = fetch_form()
    
    if not form:
        print('❌ Failed to fetch form')
        return
    
    print(f'✅ Loaded: {form["form"]["title"]}\n')
    
    # Start timer
    start_time = time.time()
    
    # Display fields and collect input
    print('Please fill out the form:\n')
    user_data = {}
    
    for page in form['pages']:
        for component in page['components']:
            if component['htmlElement'] == 'input':
                label = component['label']
                required = ' (required)' if component.get('required') else ''
                value = input(f'{label}{required}: ')
                user_data[component['id']] = value
    
    # Calculate completion time
    completion_time = int(time.time() - start_time)
    
    # Get user IP
    print('\nGetting user IP...')
    user_ip = get_user_ip()
    
    # Submit form
    print('Submitting form...')
    result = submit_form(form, user_data, completion_time, user_ip)
    
    if result.get('success'):
        print(f'\n✅ Form submitted successfully!')
        print(f'📊 Completion time: {completion_time} seconds')
        print(f'🆔 Submission ID: {result.get("submissionId")}')
    else:
        print(f'\n❌ Submission failed: {result.get("message")}')

if __name__ == '__main__':
    main()
```

### Example 2: Node.js with Express

```javascript
const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());
app.use(express.static('public'));

const FORM_API = 'http://localhost:3000';
const ANALYTICS_API = 'http://localhost:4000';

// Endpoint to fetch form
app.get('/api/form/:projectKey/:formId', async (req, res) => {
  const { projectKey, formId } = req.params;
  const { environment } = req.query;
  
  try {
    const response = await axios.get(
      `${FORM_API}/publish/${projectKey}/${formId}`,
      {
        headers: { environment: environment || 'production' }
      }
    );
    
    res.json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json({
      error: error.message
    });
  }
});

// Endpoint to submit form
app.post('/api/form/submit', async (req, res) => {
  try {
    const response = await axios.post(
      `${ANALYTICS_API}/api/submissions/submit`,
      req.body
    );
    
    res.json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json({
      error: error.message
    });
  }
});

// Endpoint to track analytics
app.post('/api/analytics/track', async (req, res) => {
  try {
    const response = await axios.post(
      `${ANALYTICS_API}/api/analytics/track`,
      req.body
    );
    
    res.json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json({
      error: error.message
    });
  }
});

app.listen(3001, () => {
  console.log('Server running on http://localhost:3001');
});
```

### Example 3: Ruby Integration

```ruby
require 'net/http'
require 'json'
require 'uri'

class FormBuilderClient
  FORM_API = 'http://localhost:3000'
  ANALYTICS_API = 'http://localhost:4000'
  
  def initialize(project_key)
    @project_key = project_key
  end
  
  # Fetch published form
  def get_form(form_id, environment)
    uri = URI("#{FORM_API}/publish/#{@project_key}/#{form_id}")
    
    http = Net::HTTP.new(uri.host, uri.port)
    request = Net::HTTP::Get.new(uri.path)
    request['environment'] = environment
    
    response = http.request(request)
    
    if response.code == '200'
      JSON.parse(response.body)
    else
      nil
    end
  end
  
  # Submit form data
  def submit_form(form_id, form_title, data, completion_time, user_ip)
    uri = URI("#{ANALYTICS_API}/api/submissions/submit")
    
    http = Net::HTTP.new(uri.host, uri.port)
    request = Net::HTTP::Post.new(uri.path)
    request['Content-Type'] = 'application/json'
    
    payload = {
      formId: form_id,
      formTitle: form_title,
      submittedData: data,
      timestamp: Time.now.utc.iso8601,
      userId: user_ip,
      completionTime: completion_time
    }
    
    request.body = payload.to_json
    response = http.request(request)
    
    JSON.parse(response.body)
  end
  
  # Track analytics event
  def track_event(event_type, field_id, field_label, form_id, value = nil)
    uri = URI("#{ANALYTICS_API}/api/analytics/track")
    
    http = Net::HTTP.new(uri.host, uri.port)
    request = Net::HTTP::Post.new(uri.path)
    request['Content-Type'] = 'application/json'
    
    payload = {
      eventType: event_type,
      fieldId: field_id,
      fieldLabel: field_label,
      value: value,
      formId: form_id,
      timestamp: Time.now.utc.iso8601
    }
    
    request.body = payload.to_json
    response = http.request(request)
    
    JSON.parse(response.body)
  end
end

# Usage example
client = FormBuilderClient.new('proj-1a2b3c4d5e')

# Fetch form
form = client.get_form('form-contact-us', 'production')
puts "Form: #{form['form']['title']}"

# Submit form
result = client.submit_form(
  'form-contact-us',
  'Contact Us Form',
  { firstName: 'John', email: 'john@example.com' },
  45,
  '192.168.1.100'
)

puts "Submitted: #{result['success']}"
```

---

## Error Codes

### HTTP Status Codes

| Code | Status | Description |
|------|--------|-------------|
| 200 | OK | Request successful |
| 400 | Bad Request | Invalid request parameters |
| 401 | Unauthorized | Authentication required |
| 403 | Forbidden | Access denied |
| 404 | Not Found | Resource not found |
| 422 | Unprocessable Entity | Validation failed |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |
| 502 | Bad Gateway | Gateway error |
| 503 | Service Unavailable | Service temporarily unavailable |

### Error Response Format

All error responses follow this structure:

```json
{
  "error": "Error Type",
  "message": "Human-readable error message",
  "statusCode": 400,
  "details": {
    "field": "fieldName",
    "reason": "specific reason"
  }
}
```

### Common Errors

| Error | Message | Solution |
|-------|---------|----------|
| Missing environment header | "Environment header is required" | Add `environment` header |
| Form not found | "Form not found or not published" | Check form ID and publish status |
| Invalid JSON | "Invalid JSON in request body" | Validate JSON syntax |
| Missing required field | "Field {name} is required" | Include all required fields |
| Validation failed | "Validation error for field {name}" | Check field format/value |

---

## Rate Limiting

### Current Limits

| Endpoint | Limit | Window | Scope |
|----------|-------|--------|-------|
| GET /publish/* | 100 req | 1 minute | Per IP |
| POST /api/submissions/submit | 10 req | 1 minute | Per IP |
| POST /api/analytics/track | 1000 req | 1 minute | Per IP |

### Rate Limit Headers

Responses include rate limit information:

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1699876800
```

### Handling Rate Limits

```javascript
async function fetchFormWithRetry(projectKey, formId, environment, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(
        `http://localhost:3000/publish/${projectKey}/${formId}`,
        { headers: { environment } }
      );
      
      if (response.status === 429) {
        // Rate limited
        const resetTime = response.headers.get('X-RateLimit-Reset');
        const waitTime = (resetTime * 1000) - Date.now();
        console.log(`Rate limited. Waiting ${waitTime}ms...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
        continue;
      }
      
      return await response.json();
    } catch (error) {
      if (i === retries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
    }
  }
}
```

---

## Best Practices

### 1. Cache Form Data

Forms don't change often - cache them:

```javascript
const formCache = new Map();

async function getFormCached(projectKey, formId, environment) {
  const cacheKey = `${projectKey}:${formId}:${environment}`;
  
  if (formCache.has(cacheKey)) {
    return formCache.get(cacheKey);
  }
  
  const form = await fetchForm(projectKey, formId, environment);
  formCache.set(cacheKey, form);
  
  // Expire cache after 1 hour
  setTimeout(() => formCache.delete(cacheKey), 3600000);
  
  return form;
}
```

### 2. Batch Analytics Events

Don't send analytics immediately - batch them:

```javascript
const eventQueue = [];
let batchTimer = null;

function queueAnalyticsEvent(event) {
  eventQueue.push(event);
  
  if (!batchTimer) {
    batchTimer = setTimeout(flushEvents, 1000); // Batch every 1 second
  }
}

async function flushEvents() {
  if (eventQueue.length === 0) return;
  
  const events = [...eventQueue];
  eventQueue.length = 0;
  batchTimer = null;
  
  // Send all events in parallel
  await Promise.all(
    events.map(event => 
      fetch('http://localhost:4000/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event)
      })
    )
  );
}
```

### 3. Handle Network Errors

Always handle network failures gracefully:

```javascript
async function submitFormSafely(formId, data) {
  try {
    const response = await fetch(
      'http://localhost:4000/api/submissions/submit',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formId,
          submittedData: data,
          timestamp: new Date().toISOString()
        })
      }
    );
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Submission failed:', error);
    
    // Store locally and retry later
    localStorage.setItem('pendingSubmission', JSON.stringify({
      formId,
      data,
      timestamp: Date.now()
    }));
    
    return { success: false, message: 'Stored for later submission' };
  }
}
```

### 4. Validate Before Submitting

Validate on client-side before API call:

```javascript
function validateFormData(form, data) {
  const errors = [];
  
  form.pages.forEach(page => {
    page.components.forEach(field => {
      // Check required fields
      if (field.required && !data[field.id]) {
        errors.push({
          field: field.id,
          message: `${field.label} is required`
        });
      }
      
      // Check validation regex
      if (field.validationRegex && data[field.id]) {
        const regex = new RegExp(field.validationRegex);
        if (!regex.test(data[field.id])) {
          errors.push({
            field: field.id,
            message: field.errorText || `Invalid format for ${field.label}`
          });
        }
      }
    });
  });
  
  return errors;
}
```

### 5. Use Environment Variables

Never hardcode API URLs:

```javascript
// .env file
FORM_API_URL=http://localhost:3000
ANALYTICS_API_URL=http://localhost:4000

// In code
const FORM_API = process.env.FORM_API_URL;
const ANALYTICS_API = process.env.ANALYTICS_API_URL;
```

### 6. Implement Timeouts

Set reasonable timeouts for API calls:

```javascript
async function fetchWithTimeout(url, options = {}, timeout = 10000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
}
```

### 7. Log API Interactions

Log all API calls for debugging:

```javascript
async function apiCall(endpoint, options) {
  const startTime = Date.now();
  
  console.log(`[API] ${options.method || 'GET'} ${endpoint}`);
  
  try {
    const response = await fetch(endpoint, options);
    const duration = Date.now() - startTime;
    
    console.log(`[API] ✅ ${response.status} in ${duration}ms`);
    
    return response;
  } catch (error) {
    const duration = Date.now() - startTime;
    
    console.error(`[API] ❌ Failed after ${duration}ms:`, error.message);
    
    throw error;
  }
}
```

---

## Support & Resources

### Documentation
- **SDK Reference**: See SDK_REFERENCE.md for JavaScript/TypeScript SDK
- **API Reference**: This document

### Links
- **Repository**: https://github.com/PandikumarKennady/form-builder-sdk
- **Issue Tracker**: https://github.com/PandikumarKennady/form-builder-sdk/issues

### Contact
- **Author**: Pandi Kumar
- Please raise questions on the issue tracker linked above

### Testing Endpoints

For development and testing, you can use these local endpoints:
- Form API: `http://localhost:3000`
- Analytics API: `http://localhost:4000`

### License
MIT License - see LICENSE file for details

---

**Last Updated:** November 12, 2025  
**Version:** 1.0.1  
**API Version:** v1

