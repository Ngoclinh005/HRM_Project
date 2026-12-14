from wsgiref import headers
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from .models import Employee
from django.http import HttpResponse
import csv
from io import BytesIO, StringIO
from datetime import datetime, date
from django.db.models import Q, Count
from django.core.paginator import Paginator
from django.db import transaction, IntegrityError
from django.core.exceptions import ValidationError
from django.contrib import messages
from django.utils import timezone
from django.utils.dateparse import parse_date
import logging
from django.contrib.auth import authenticate, login, logout

logger = logging.getLogger(__name__)
def login_view(request):
    if request.method == 'GET' and request.user.is_authenticated:
        logout(request)

    error = ''

    if request.method == 'POST':
        username = request.POST.get('username', '').strip()
        password = request.POST.get('password', '')

        try:
            user = authenticate(
                request,
                username=username,
                password=password
            )

            if user is not None:
                login(request, user)
                return redirect('dashboard_home')

            error = 'Tên đăng nhập hoặc mật khẩu không đúng!'

        except Exception:
            logger.exception("NexHrm login failed")
            raise

    return render(
        request,
        'dashboard/login.html',
        {'error': error}
    )


@login_required(login_url='login')
def dashboard_home(request):

    # ================= TÀI KHOẢN =================

    display_name = (
        request.user.get_full_name()
        or request.user.username
    )

    # ================= THỐNG KÊ NHÂN VIÊN =================

    total_employees = Employee.objects.count()

    active_employees = Employee.objects.filter(
        status='active'
    ).count()

    probation_employees = Employee.objects.filter(
        status='probation'
    ).count()

    resigned_employees = Employee.objects.filter(
        status='resigned'
    ).count()

    # ================= THỐNG KÊ PHÒNG BAN =================

    department_stats = list(
        Employee.objects.values('department')
        .annotate(employee_count=Count('id'))
        .order_by('-employee_count')
    )

    for department in department_stats:

        if total_employees > 0:

            department['percentage'] = round(
                department['employee_count']
                / total_employees * 100
            )

        else:

            department['percentage'] = 0

    # ================= NHÂN VIÊN MỚI =================

    recent_employees = Employee.objects.order_by(
        '-created_at', '-id'
    )[:5]

    # ================= DỮ LIỆU CHẤM CÔNG =================

    # Chưa xây dựng model chấm công
    # None biểu thị chưa có dữ liệu

    on_time_count = None
    late_count = None
    leave_count = None
    absent_count = None
    no_shift_count = None
    attendance_rate = None

    # ================= CONTEXT =================

    context = {

        'display_name': display_name,

        'total_employees': total_employees,
        'active_employees': active_employees,
        'probation_employees': probation_employees,
        'resigned_employees': resigned_employees,

        'department_stats': department_stats,
        'recent_employees': recent_employees,

        'on_time_count': on_time_count,
        'late_count': late_count,
        'leave_count': leave_count,
        'absent_count': absent_count,
        'no_shift_count': no_shift_count,
        'attendance_rate': attendance_rate,

    }

    return render(
        request,
        'dashboard/index.html',
        context
    )



@login_required(login_url='login')
def employees_view(request):

    # ================= THÔNG TIN TÀI KHOẢN =================

    display_name = (
        request.user.get_full_name()
        or request.user.username
    )


    # ================= THÊM / SỬA NHÂN VIÊN =================

    if request.method == 'POST':

        employee_id = request.POST.get(
            'employee_id', ''
        ).strip()

        try:

            with transaction.atomic():

                # CHỈNH SỬA NHÂN VIÊN

                if employee_id:

                    employee = get_object_or_404(
                        Employee,
                        pk=employee_id
                    )

                    is_edit = True

                # THÊM NHÂN VIÊN

                else:

                    employee = Employee()

                    is_edit = False

                    employee_code = request.POST.get(
                        'employee_code', ''
                    ).strip()

                    # Tự động tạo mã nhân viên

                    if not employee_code:

                        number = 1

                        while Employee.objects.filter(
                            employee_code=f'NV{number:03d}'
                        ).exists():

                            number += 1

                        employee_code = f'NV{number:03d}'

                    employee.employee_code = employee_code


                # ================= THÔNG TIN CÁ NHÂN =================

                employee.full_name = request.POST.get(
                    'full_name', ''
                ).strip()

                employee.email = request.POST.get(
                    'email', ''
                ).strip()

                employee.phone = request.POST.get(
                    'phone', ''
                ).strip()

                employee.gender = request.POST.get(
                    'gender', ''
                ).strip()

                employee.address = request.POST.get(
                    'address', ''
                ).strip()


                # ================= NGÀY SINH =================

                dob = request.POST.get('dob', '').strip()

                employee.date_of_birth = (
                    parse_date(dob) if dob else None
                )

                if dob and employee.date_of_birth is None:

                    raise ValidationError(
                        'Ngày sinh không hợp lệ.'
                    )

                if (
                    employee.date_of_birth
                    and employee.date_of_birth > timezone.localdate()
                ):

                    raise ValidationError(
                        'Ngày sinh không được lớn hơn ngày hiện tại.'
                    )


                # ================= THÔNG TIN CÔNG VIỆC =================

                employee.department = request.POST.get(
                    'department', ''
                ).strip()

                employee.position = request.POST.get(
                    'position', ''
                ).strip()

                employee.status = request.POST.get(
                    'status', 'active'
                )

                start_date = request.POST.get(
                    'start_date', ''
                ).strip()

                employee.start_date = (
                    parse_date(start_date)
                    if start_date else None
                )

                if start_date and employee.start_date is None:

                    raise ValidationError(
                        'Ngày vào làm không hợp lệ.'
                    )

                employee.remote_work = (
                    request.POST.get('remote_work') == 'on'
                )


                # ================= KIỂM TRA DỮ LIỆU =================

                if not employee.full_name:

                    raise ValidationError(
                        'Vui lòng nhập họ và tên nhân viên.'
                    )

                if (
                    employee.date_of_birth
                    and employee.start_date
                    and employee.start_date < employee.date_of_birth
                ):

                    raise ValidationError(
                        'Ngày vào làm không được trước ngày sinh.'
                    )

                # Kiểm tra dữ liệu theo model Employee

                employee.full_clean()

                # Lưu vào database

                employee.save()


            # ================= THÔNG BÁO THÀNH CÔNG =================

            if is_edit:

                messages.success(
                    request,
                    f'Đã cập nhật hồ sơ {employee.full_name}.'
                )

            else:

                messages.success(
                    request,
                    f'Đã thêm nhân viên {employee.full_name} thành công.'
                )

            return redirect('employees')


        # ================= XỬ LÝ LỖI =================

        except ValidationError as error:

            messages.error(
                request,
                'Không thể lưu hồ sơ: '
                + '; '.join(error.messages)
            )

        except IntegrityError:

            messages.error(
                request,
                'Mã nhân viên đã tồn tại hoặc dữ liệu bị trùng.'
            )

        except ValueError:

            messages.error(
                request,
                'Thông tin ngày tháng hoặc mã hồ sơ không hợp lệ.'
            )


        # ================= THỐNG KÊ NHÂN VIÊN =================

    status_counts = {
        item['status']: item['total']
        for item in Employee.objects
        .values('status')
        .annotate(total=Count('id'))
        .order_by()
    }

    total_employees = sum(status_counts.values())

    active_employees = status_counts.get('active', 0)

    probation_employees = status_counts.get('probation', 0)

    resigned_employees = status_counts.get('resigned', 0)

    # ================= THỐNG KÊ BỘ LỌC TRẠNG THÁI =================

    status_options = [
        {
            'value': value,
            'label': label,
            'count': status_counts.get(value, 0)
        }
        for value, label in Employee.STATUS_CHOICES
    ]

    # ================= DANH SÁCH PHÒNG BAN =================

    default_departments = [
        'Phòng ban chung',
        'Nhân sự',
        'Kỹ thuật',
        'Kinh doanh',
        'Kế toán',
        'Vận hành',
        'Marketing',
    ]

    department_counts = {
        item['department']: item['employee_count']
        for item in Employee.objects
        .values('department')
        .annotate(employee_count=Count('id'))
        .order_by('department')
    }

    department_names = list(dict.fromkeys(
        default_departments + [
            name for name in department_counts if name
        ]
    ))

    departments = [
        {
            'department': name,
            'employee_count': department_counts.get(name, 0)
        }
        for name in department_names
    ]

    department_options = [
        {
            'value': name,
            'label': name,
            'count': department_counts.get(name, 0)
        }
        for name in department_names
    ]

    # ================= DANH SÁCH CHỨC VỤ =================

    default_positions = [
        'Nhân viên',
        'Trưởng nhóm',
        'Chuyên viên',
    ]

    position_counts = {
        item['position']: item['employee_count']
        for item in Employee.objects
        .values('position')
        .annotate(employee_count=Count('id'))
        .order_by('position')
    }

    positions = list(dict.fromkeys(
        default_positions + [
            name for name in position_counts if name
        ]
    ))

    position_options = [
        {
            'value': name,
            'label': name,
            'count': position_counts.get(name, 0)
        }
        for name in positions
    ]

    # ================= LẤY ĐIỀU KIỆN TÌM KIẾM =================

    search_query = request.GET.get(
        'search', ''
    ).strip()

    department_filters = [
        value for value in request.GET.getlist('department')
        if value
    ]

    position_filters = [
        value for value in request.GET.getlist('position')
        if value
    ]

    status_filters = [
        value for value in request.GET.getlist('status')
        if value in dict(Employee.STATUS_CHOICES)
    ]


    # ================= DANH SÁCH NHÂN VIÊN =================

    all_employees = Employee.objects.all().order_by(
        'employee_code'
    )


    # TÌM KIẾM

    if search_query:

        all_employees = all_employees.filter(

            Q(full_name__icontains=search_query)
            | Q(employee_code__icontains=search_query)
            | Q(email__icontains=search_query)
            | Q(phone__icontains=search_query)

        )


      # ================= LỌC PHÒNG BAN =================

    if department_filters:
        all_employees = all_employees.filter(
            department__in=department_filters
        )

    # ================= LỌC CHỨC VỤ =================

    if position_filters:
        all_employees = all_employees.filter(
            position__in=position_filters
        )

    # ================= LỌC TRẠNG THÁI =================

    if status_filters:
        all_employees = all_employees.filter(
            status__in=status_filters
        )

    # ================= PHÂN TRANG =================

    paginator = Paginator(all_employees, 25)

    filtered_count = paginator.count

    page_number = request.GET.get('page')

    employees = paginator.get_page(page_number)


   
    # ================= CONTEXT =================

    filter_params = request.GET.copy()
    filter_params.pop('page', None)

    context = {

        'display_name': display_name,

        'employees': employees,

        # THỐNG KÊ NHÂN VIÊN

        'total_employees': total_employees,
        'active_employees': active_employees,
        'probation_employees': probation_employees,
        'resigned_employees': resigned_employees,

        'filtered_count': filtered_count,

        # DANH SÁCH PHÒNG BAN VÀ CHỨC VỤ

        'departments': departments,
        'positions': positions,

        # DỮ LIỆU DROPDOWN CHECKBOX

        'status_options': status_options,
        'department_options': department_options,
        'position_options': position_options,

        # CÁC MỤC ĐANG ĐƯỢC CHỌN

        'search_query': search_query,

        'department_filters': department_filters,
        'position_filters': position_filters,
        'status_filters': status_filters,

        # TƯƠNG THÍCH VỚI GIAO DIỆN CŨ

        'department_filter': (
            department_filters[0] if department_filters else ''
        ),

        'position_filter': (
            position_filters[0] if position_filters else ''
        ),

        'status_filter': (
            status_filters[0] if status_filters else ''
        ),

        # GIỮ BỘ LỌC KHI CHUYỂN TRANG

        'filter_query': filter_params.urlencode(),

        # TRẠNG THÁI NHẬP EXCEL

        'imported_count': None,

    }

    return render(
        request,
        'dashboard/employees.html',
        context
    )



@login_required(login_url='login')
def import_employees(request):
    import openpyxl
    if request.method != 'POST':
        return redirect('employees')

    uploaded_file = request.FILES.get('import_file')

    if not uploaded_file:
        return redirect('employees')

    file_name = uploaded_file.name.lower()

    try:
        # ĐỌC FILE EXCEL
        if file_name.endswith('.xlsx'):
            workbook = openpyxl.load_workbook(
                uploaded_file,
                data_only=True,
                read_only=True
            )
            sheet = workbook.active
            rows = list(sheet.iter_rows(values_only=True))
            workbook.close()

        # ĐỌC FILE CSV
        elif file_name.endswith('.csv'):
            content = uploaded_file.read()

            try:
                decoded = content.decode('utf-8-sig')
            except UnicodeDecodeError:
                decoded = content.decode('cp1258')

            try:
                dialect = csv.Sniffer().sniff(
                    decoded[:2048],
                    delimiters=',;'
                )
            except csv.Error:
                dialect = csv.excel

            rows = list(csv.reader(StringIO(decoded), dialect))

        else:
            return redirect('employees')

                # TÌM DÒNG TIÊU ĐỀ
        headers = None
        header_index = None

        for index, row in enumerate(rows[:5]):
            normalized = [
                str(value).strip().lower()
                if value is not None else ''
                for value in row
            ]

            if 'mã nhân viên' in normalized:
                headers = normalized
                header_index = index
                break

        if headers is None:
            raise ValueError(
                'Không tìm thấy tiêu đề Mã nhân viên.'
            )

        for index, row in enumerate(rows[:5]):
            normalized = [
                str(value).strip().lower() if value is not None else ''
                for value in row
            ]

            if 'mã nhân viên' in normalized:
                headers = normalized
                header_index = index
                break

            if headers is None:
                raise ValueError(
                    f'Không tìm thấy tiêu đề Mã nhân viên. '
                    f'Các dòng đầu file: {rows[:5]}'
                )

        # ÁNH XẠ TÊN CỘT
        column_map = {
            name: index
            for index, name in enumerate(headers)
            if name
        }

        required_columns = ['mã nhân viên', 'họ và tên']

        if not all(name in column_map for name in required_columns):
            raise ValueError(
                f'Thiếu cột bắt buộc. Các cột tìm thấy: {headers}'
            )
           

        imported_count = 0
        created_count = 0
        updated_count = 0
        error_list = []
        imported_codes = set()

        def get_value(row, column):
            index = column_map.get(column)

            if index is None or index >= len(row):
                return ''

            value = row[index]

            if value is None:
                return ''

            return value

        def parse_date(value):
            if not value:
                return None

            if isinstance(value, datetime):
                return value.date()

            if isinstance(value, date):
                return value

            for date_format in (
                '%d/%m/%Y',
                '%Y-%m-%d',
                '%d-%m-%Y'
            ):
                try:
                    return datetime.strptime(
                        str(value).strip(),
                        date_format
                    ).date()
                except ValueError:
                    continue

            raise ValueError('Ngày tháng không đúng định dạng')

        # ĐỌC TỪNG DÒNG NHÂN VIÊN
        for row_number, row in enumerate(
            rows[header_index + 1:],
            header_index + 2
        ):
            if not row or not any(
                value is not None and str(value).strip()
                for value in row
            ):
                continue

            try:
                employee_code = str(
                    get_value(row, 'mã nhân viên')
                ).strip()

                full_name = str(
                    get_value(row, 'họ và tên')
                ).strip()

                if not employee_code or not full_name:
                    raise ValueError(
                        'Thiếu mã nhân viên hoặc họ và tên'
                    )

                if employee_code in imported_codes:
                    raise ValueError('Mã nhân viên bị trùng trong file Excel')

                existing_employee = Employee.objects.filter(
                    employee_code=employee_code
                ).first()

                # GIỚI TÍNH
                gender_value = str(
                    get_value(row, 'giới tính')
                ).strip().lower()

                gender_map = {
                    'male': 'male',
                    'nam': 'male',
                    'female': 'female',
                    'nữ': 'female',
                    'nu': 'female',
                    'other': 'other',
                    'khác': 'other',
                    'khac': 'other',
                    '': '',
                }

                if gender_value not in gender_map:
                    raise ValueError('Giới tính không hợp lệ')

                gender = gender_map[gender_value]

                # TRẠNG THÁI
                status_value = str(
                    get_value(row, 'trạng thái')
                ).strip().lower()

                status_map = {
                    'active': 'active',
                    'đang làm việc': 'active',
                    'probation': 'probation',
                    'thử việc': 'probation',
                    'leave': 'leave',
                    'nghỉ phép': 'leave',
                    'resigned': 'resigned',
                    'đã nghỉ việc': 'resigned',
                    '': 'active',
                }

                if status_value not in status_map:
                    raise ValueError('Trạng thái không hợp lệ')

                status = status_map[status_value]

                # LÀM VIỆC TỪ XA
                remote_value = str(
                    get_value(row, 'làm việc từ xa')
                ).strip().lower()

                remote_map = {
                    'true': True,
                    'có': True,
                    'yes': True,
                    '1': True,
                    'false': False,
                    'không': False,
                    'no': False,
                    '0': False,
                    '': False,
                }

                if remote_value not in remote_map:
                    raise ValueError(
                        'Thông tin làm việc từ xa không hợp lệ'
                    )

                # Nếu đã tồn tại thì cập nhật, nếu chưa có thì tạo mới
                if existing_employee:
                    employee = existing_employee
                    updated_count += 1
                else:
                    employee = Employee(employee_code=employee_code)
                    created_count += 1

                # CẬP NHẬT THÔNG TIN NHÂN VIÊN
                employee.full_name = full_name
                employee.gender = gender
                employee.date_of_birth = parse_date(
                    get_value(row, 'ngày sinh')
                )
                employee.phone = str(
                    get_value(row, 'số điện thoại')
                ).strip()
                employee.email = str(
                    get_value(row, 'email')
                ).strip()
                employee.address = str(
                    get_value(row, 'địa chỉ')
                ).strip()
                employee.department = str(
                    get_value(row, 'phòng ban')
                ).strip()
                employee.position = str(
                    get_value(row, 'chức vụ')
                ).strip()
                employee.start_date = parse_date(
                    get_value(row, 'ngày vào làm')
                )
                employee.status = status
                employee.remote_work = remote_map[remote_value]

                employee.save()

                imported_codes.add(employee_code)
                imported_count += 1

            except Exception as e:
                error_list.append(
                    f'Dòng {row_number}: {str(e)}'
                )

        # HIỂN THỊ KẾT QUẢ
        employees = Employee.objects.all()

        return render(request, 'dashboard/employees.html', {
            'display_name': (
                request.user.get_full_name()
                or request.user.username
            ),
            'employees': employees,
            'total_employees': employees.count(),
            'error_message': None,
            'imported_count': imported_count,
            'import_errors': error_list,
            'created_count': created_count,
            'updated_count': updated_count,
        })

    except Exception as e:
        employees = Employee.objects.all()

        return render(request, 'dashboard/employees.html', {
            'display_name': (
                request.user.get_full_name()
                or request.user.username
            ),
            'employees': employees,
            'total_employees': employees.count(),
            'error_message': f'Lỗi khi nhập file: {str(e)}',
            'imported_count': None,
            'import_errors': [],
        })


@login_required(login_url='login')
def export_employees_excel(request):
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
    employees = Employee.objects.all().order_by('employee_code')

    workbook = Workbook()
    sheet = workbook.active
    sheet.title = 'Danh sách nhân viên'

    headers = [
        'Mã nhân viên', 'Họ và tên', 'Giới tính', 'Ngày sinh',
        'Số điện thoại', 'Email', 'Địa chỉ', 'Phòng ban',
        'Chức vụ', 'Ngày vào làm', 'Trạng thái', 'Làm việc từ xa'
    ]

    # Tạo tiêu đề
    for col, header in enumerate(headers, 1):
        cell = sheet.cell(row=1, column=col, value=header)
        cell.font = Font(bold=True, color='000000', size=11)
        cell.fill = PatternFill(
            fill_type='solid',
            fgColor='FFFFFF'
        )
        cell.alignment = Alignment(
            horizontal='center',
            vertical='center',
            wrap_text=True
        )

    # Đổ dữ liệu nhân viên
    for row, employee in enumerate(employees, 2):
        values = [
            employee.employee_code,
            employee.full_name,
            employee.get_gender_display(),
            employee.date_of_birth,
            employee.phone,
            employee.email,
            employee.address,
            employee.department,
            employee.position,
            employee.start_date,
            employee.get_status_display(),
            'Có' if employee.remote_work else 'Không',
        ]

        for col, value in enumerate(values, 1):
            cell = sheet.cell(row=row, column=col, value=value)
            cell.alignment = Alignment(
                vertical='center',
                wrap_text=True
            )
            cell.border = Border(
                bottom=Side(style='thin', color='E2E8F0')
            )

        sheet.cell(row=row, column=4).number_format = 'DD/MM/YYYY'
        sheet.cell(row=row, column=10).number_format = 'DD/MM/YYYY'

    # Tự động điều chỉnh độ rộng cột
    for column in sheet.columns:
        column_letter = column[0].column_letter
        max_length = max(
            len(str(cell.value or ''))
            for cell in column
        )
        sheet.column_dimensions[column_letter].width = min(
            max(max_length + 4, 15), 35
        )

    # Căn chỉnh bảng
    sheet.row_dimensions[1].height = 32
    sheet.freeze_panes = 'A2'

    if sheet.max_row >= 2:
        sheet.auto_filter.ref = f'A1:L{sheet.max_row}'

    # Xuất file Excel
    response = HttpResponse(
        content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    )
    response['Content-Disposition'] = (
        'attachment; filename="NexHrm_Employee_List.xlsx"'
    )

    workbook.save(response)
    return response


def logout_view(request):
    logout(request)
    return redirect('login')

@login_required(login_url='login')
def download_employee_template(request):
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
    from openpyxl.worksheet.datavalidation import DataValidation
    workbook = Workbook()
    sheet = workbook.active
    sheet.title = 'Danh sách nhân viên'

    # TIÊU ĐỀ
    sheet.merge_cells('A1:L1')
    sheet['A1'] = 'NEXHRM - DANH SÁCH NHÂN VIÊN'
    sheet['A1'].font = Font(
        name='Arial', size=16, bold=True, color='FFFFFF'
    )
    sheet['A1'].fill = PatternFill(
        'solid', fgColor='2563EB'
    )
    sheet['A1'].alignment = Alignment(
        horizontal='center', vertical='center'
    )
    sheet.row_dimensions[1].height = 35

    sheet.merge_cells('A2:L2')
    sheet['A2'] = 'Vui lòng nhập thông tin nhân viên theo hướng dẫn'
    sheet['A2'].font = Font(
        name='Arial', size=10, italic=True, color='64748B'
    )
    sheet['A2'].alignment = Alignment(horizontal='center')

    # CÁC CỘT DỮ LIỆU
    headers = [
        'Mã nhân viên',
        'Họ và tên',
        'Giới tính',
        'Ngày sinh',
        'Số điện thoại',
        'Email',
        'Địa chỉ',
        'Phòng ban',
        'Chức vụ',
        'Ngày vào làm',
        'Trạng thái',
        'Làm việc từ xa',
    ]

    for col, header in enumerate(headers, 1):
        cell = sheet.cell(row=4, column=col, value=header)
        cell.font = Font(bold=True, color='FFFFFF')
        cell.fill = PatternFill('solid', fgColor='17243A')
        cell.alignment = Alignment(
            horizontal='center', vertical='center'
        )

    # TẠO SẴN 20 DÒNG TRỐNG
    for row in range(5, 25):
        for col in range(1, 13):
            cell = sheet.cell(row=row, column=col)
            cell.alignment = Alignment(vertical='center')
            cell.border = Border(
                bottom=Side(style='thin', color='E2E8F0')
            )

        sheet.cell(row=row, column=4).number_format = 'DD/MM/YYYY'
        sheet.cell(row=row, column=10).number_format = 'DD/MM/YYYY'

    # DANH SÁCH LỰA CHỌN GIỚI TÍNH
    gender_validation = DataValidation(
        type='list',
        formula1='"male,female,other"',
        allow_blank=True
    )
    sheet.add_data_validation(gender_validation)
    gender_validation.add('C5:C24')

    # DANH SÁCH LỰA CHỌN TRẠNG THÁI
    status_validation = DataValidation(
        type='list',
        formula1='"active,probation,leave,resigned"',
        allow_blank=True
    )
    sheet.add_data_validation(status_validation)
    status_validation.add('K5:K24')

    # LÀM VIỆC TỪ XA
    remote_validation = DataValidation(
        type='list',
        formula1='"TRUE,FALSE"',
        allow_blank=True
    )
    sheet.add_data_validation(remote_validation)
    remote_validation.add('L5:L24')

    # ĐỘ RỘNG CÁC CỘT
    widths = [18, 25, 15, 16, 18, 28, 30, 22, 22, 18, 18, 20]

    for index, width in enumerate(widths, 1):
        sheet.column_dimensions[
            sheet.cell(row=4, column=index).column_letter
        ].width = width

    sheet.row_dimensions[4].height = 30
    sheet.freeze_panes = 'A5'

    # BẬT BỘ LỌC
    sheet.auto_filter.ref = 'A4:L24'

    # TRẢ FILE EXCEL VỀ TRÌNH DUYỆT
    response = HttpResponse(
        content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    )

    response['Content-Disposition'] = (
        'attachment; filename="NexHrm_Employee_Template.xlsx"'
    )

    workbook.save(response)

    return response

# ================= BẢN TIN NỘI BỘ =================

@login_required(login_url='login')
def news_view(request):

    display_name = (
        request.user.get_full_name()
        or request.user.username
    )

    context = {
        'display_name': display_name,
        'total_news': 0,
        'announcement_count': 0,
        'event_count': 0,
        'pinned_count': 0,
    }

    return render(
        request,
        'dashboard/news.html',
        context
    )

# ================= CA & LỊCH LÀM VIỆC =================

@login_required(login_url='login')
def shifts_view(request):

    display_name = (
        request.user.get_full_name()
        or request.user.username
    )

    # Danh sách nhân viên còn làm việc

    employees = Employee.objects.filter(
        status__in=['active', 'probation', 'leave']
    ).order_by('full_name')

    context = {
        'display_name': display_name,
        'employees': employees,
        'total_employees': employees.count(),
        'total_shifts': 5,
        'today': timezone.localdate(),
    }

    return render(
        request,
        'dashboard/shifts.html',
        context
    )

# ================= ĐIỂM DANH THỜI GIAN THỰC =================

@login_required(login_url='login')
def attendance_view(request):

    display_name = (
        request.user.get_full_name()
        or request.user.username
    )

    # ================= DANH SÁCH NHÂN VIÊN =================

    employees = Employee.objects.filter(
        status__in=['active', 'probation']
    ).order_by('full_name')

    total_employees = employees.count()

    # ================= THỐNG KÊ ĐIỂM DANH =================

    # Dữ liệu tạm thời khi chưa kết nối hệ thống phân ca

    scheduled_count = 0

    on_time_count = 0

    late_count = 0

    not_checked_count = 0

    no_shift_count = total_employees

    # ================= CONTEXT =================

    context = {

        'display_name': display_name,

        'employees': employees,

        'total_employees': total_employees,

        'scheduled_count': scheduled_count,

        'on_time_count': on_time_count,

        'late_count': late_count,

        'not_checked_count': not_checked_count,

        'no_shift_count': no_shift_count,

        'today': timezone.localdate(),

        'updated_at': timezone.localtime(timezone.now()),

        'today_shifts': [],

        'attendance_locations': [],

        'attendance_alerts': [],

        'is_demo': True,

    }

    return render(
        request,
        'dashboard/attendance.html',
        context
    )
# ================= ĐƠN TỪ =================

@login_required(login_url='login')
def requests_view(request):

    display_name = (
        request.user.get_full_name()
        or request.user.username
    )

    context = {
        'display_name': display_name,

        'my_requests': [],
        'pending_requests': [],
        'my_request_count': 0,
        'pending_request_count': 0,

        'company_holidays': [],
        'leave_balance': None,

        'today': timezone.localdate(),
    }

    return render(
        request,
        'dashboard/requests.html',
        context
    )
# ================= BẢNG CÔNG =================

@login_required(login_url='login')
def timesheet_view(request):

    display_name = (
        request.user.get_full_name()
        or request.user.username
    )

    today = timezone.localdate()

    employees = Employee.objects.filter(
        status__in=['active', 'probation']
    ).order_by('full_name')

    context = {

        'display_name': display_name,

        'employees': employees,

        'total_employees': employees.count(),

        'today': today,

        'current_month': today.month,

        'current_year': today.year,

        'is_locked': False,

        'is_generated': False,

    }

    return render(
        request,
        'dashboard/timesheet.html',
        context
    )