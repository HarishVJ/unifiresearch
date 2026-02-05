import json
import base64

# Replace this with your actual JWT token
token = "your-jwt-token-here"

parts = token.split('.')

header = json.loads(base64.urlsafe_b64decode(parts[0] + '=='))
payload = json.loads(base64.urlsafe_b64decode(parts[1] + '=='))

print("=" * 80)
print("JWT TOKEN HEADER:")
print("=" * 80)
print(json.dumps(header, indent=2))

print("\n" + "=" * 80)
print("JWT TOKEN PAYLOAD:")
print("=" * 80)
print(json.dumps(payload, indent=2))

print("\n" + "=" * 80)
print("SEARCHING FOR EMPLOYEE ID:")
print("=" * 80)

employee_id_fields = ['employeeid', 'employee_id', 'empid', 'emp_id', 'eid']
found = False

for key, value in payload.items():
    if any(field in key.lower() for field in employee_id_fields):
        print(f"✓ Found: {key} = {value}")
        found = True

if not found:
    print("✗ No employee ID field found in token")
    print("\nAvailable fields:")
    for key in payload.keys():
        print(f"  - {key}")
