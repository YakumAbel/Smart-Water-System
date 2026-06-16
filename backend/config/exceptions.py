from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    """
    Standardizes API error responses.

    Instead of random DRF error shapes, errors become:

    {
        "success": false,
        "status_code": 400,
        "error": "Validation Error",
        "details": {...}
    }
    """

    response = exception_handler(exc, context)

    if response is None:
        return response

    status_code = response.status_code
    details = response.data

    if status_code == 400:
        error = "Validation Error"
    elif status_code == 401:
        error = "Authentication Error"
    elif status_code == 403:
        error = "Permission Denied"
    elif status_code == 404:
        error = "Not Found"
    elif status_code == 405:
        error = "Method Not Allowed"
    elif status_code >= 500:
        error = "Server Error"
    else:
        error = "API Error"

    response.data = {
        "success": False,
        "status_code": status_code,
        "error": error,
        "details": details,
    }

    return response