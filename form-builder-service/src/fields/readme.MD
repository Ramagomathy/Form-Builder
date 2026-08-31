# Fields API Specification

## Overview
The Fields API manages form field templates that define the structure and validation rules for form inputs.

## Endpoints

| Method | Endpoint | Description | Request Body | Query Parameters | Response |
|--------|----------|-------------|--------------|------------------|----------|
| **POST** | `/fields` | Create a new field template | [CreateFieldDto](#createfielddto) | - | `{ field_id: string }` |
| **GET** | `/fields` | Get list of fields with pagination | - | [FieldQueryDto](#fieldquerydto) | [FieldListResponse](#fieldlistresponse) |
| **GET** | `/fields/:fieldId` | Get a single field by ID | - | - | [FieldModel](#formfieldmodel) |
| **PATCH** | `/fields/:fieldId` | Update field configuration | Partial\<[CreateFieldDto](#createfielddto)\> | - | `{ updated: true }` |
| **DELETE** | `/fields/:fieldId` | Remove field template | - | - | `{ deleted: true }` |

---

## Data Transfer Objects (DTOs)

### CreateFieldDto
Request body for creating a field.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `field_type` | `string` | ✅ Yes | Type of the field (e.g., "text", "number", "email", "select") |
| `label` | `string` | ✅ Yes | Display label for the field |
| `default_value` | `any` | ❌ No | Default value for the field |
| `placeholder` | `string` | ❌ No | Placeholder text |
| `required` | `boolean` | ❌ No | Whether the field is required (default: `false`) |
| `validation_regex` | `string` | ❌ No | Regular expression for validation |
| `meta` | `object` | ❌ No | Additional metadata as key-value pairs |
| `deleted_at` | `boolean` | ❌ No | Soft delete flag (default: `false`) |

**Example:**
```json
{
  "field_type": "email",
  "label": "Email Address",
  "placeholder": "Enter your email",
  "required": true,
  "validation_regex": "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
  "meta": {
    "icon": "envelope",
    "helpText": "We'll never share your email"
  }
}
```

---

### FieldQueryDto
Query parameters for listing fields.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `skip` | `number` | ❌ No | `0` | Number of records to skip |
| `limit` | `number` | ❌ No | `10` | Number of records to return (max: 100) |
| `sortOrder` | `string` | ❌ No | `"desc"` | Sort order: `"asc"` or `"desc"` |
| `sortField` | `string` | ❌ No | `"created_at"` | Field to sort by |
| `search` | `string` | ❌ No | `""` | Search term (searches in label, field_type, placeholder) |

**Example:**
```
GET /fields?skip=0&limit=20&sortOrder=asc&sortField=label&search=email
```

---

## Response Models

### FieldListResponse
Response for `GET /fields`

| Field | Type | Description |
|-------|------|-------------|
| `data` | `FieldModel[]` | Array of field objects |
| `total` | `number` | Total count of fields matching the query |

**Example:**
```json
{
  "data": [
    {
      "uid": "123e4567-e89b-12d3-a456-426614174000",
      "field_type": "email",
      "label": "Email Address",
      "placeholder": "Enter your email",
      "required": true,
      "validation_regex": "^[a-zA-Z0-9._%+-]+@...",
      "meta": { "icon": "envelope" }
    }
  ],
  "total": 1
}
```

---

### FieldModel
Complete field model with all properties.

| Operation  | Endpoint                    | Description                | Input                                          | Output                          |
| ---------- | --------------------------- | -------------------------- | ---------------------------------------------- | ------------------------------- |
| Create     | `POST /fields`              | Create reusable form field | `{ type, defaults?, label, ph?, req?, meta? }` | `{ field_id }`                  |
| Read (All) | `GET /fields`               | List all field templates   | —                                              | `[ { id, type, label } ]`       |
| Read (One) | `GET /fields/{field_id}`    | Get field details          | —                                              | `{ id, type, label, defaults }` |
| Update     | `PATCH /fields/{field_id}`  | Update field config        | Partial object                                 | `{ updated: true }`             |
| Delete     | `DELETE /fields/{field_id}` | Remove field template      | —                                              | `{ deleted: true }`             |
| Field | Type | Description |
|-------|------|-------------|
| `uid` | `string` | Unique identifier (UUID) |
| `field_type` | `string` | Type of the field |
| `label` | `string` | Display label |
| `default_value` | `any` | Default value |
| `placeholder` | `string` | Placeholder text |
| `required` | `boolean` | Whether field is required |
| `validation_regex` | `string` | Validation regex pattern |
| `meta` | `object` | Additional metadata |

---

## Field Types

Common field types include:

- `text` - Single-line text input
- `textarea` - Multi-line text input
- `email` - Email address input
- `number` - Numeric input
- `tel` - Phone number input
- `date` - Date picker
- `time` - Time picker
- `datetime` - Date and time picker
- `select` - Dropdown selection
- `radio` - Radio button group
- `checkbox` - Checkbox group
- `file` - File upload
- `url` - URL input
- `color` - Color picker

---

## Error Responses

All endpoints return standard error responses:

**500 Internal Server Error**
```json
{
  "statusCode": 500,
  "message": "Failed to create field: <error details>"
}
```

**404 Not Found** (for GET/PATCH/DELETE by ID)
```json
{
  "statusCode": 500,
  "message": "Field not found"
}
```

---

## Notes

- No authentication headers required for Fields API
- All fields are standalone templates and not tied to specific organizations
- Use `meta` field to store custom properties specific to your application
- The `validation_regex` should be a valid JavaScript regular expression pattern
- Soft deletes are supported via the `deleted_at` field
