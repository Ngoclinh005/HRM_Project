
from django.urls import path
from . import views

urlpatterns = [
    path("", views.login_view, name="login"),
    path("dashboard/", views.dashboard_home, name="dashboard_home"),
    path("employees/", views.employees_view, name="employees"),

    path(
        "employees/download-template/",
        views.download_employee_template,
        name="download_employee_template"
    ),
    path(
        "employees/import/",
        views.import_employees,
        name="import_employees"
    ),
    path(
        "employees/export-excel/",
        views.export_employees_excel,
        name="export_employees_excel"
    ),
    path("news/", views.news_view, name="news"),
    path("shifts/", views.shifts_view, name="shifts"),
    path("attendance/", views.attendance_view, name="attendance"),
    path("requests/", views.requests_view, name="requests"),
    path("timesheet/", views.timesheet_view, name="timesheet"),
    path("logout/", views.logout_view, name="logout"),
    ]