<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <title>Welcome to RedStreet</title>
</head>

<body style="margin:0; padding:0; background-color:#f5f5f5; font-family:Arial, sans-serif;">

    <table cellpadding="0" cellspacing="0" width="100%" style="background-color:#f5f5f5; padding:20px 0;">
        <tr>
            <td align="center">

                <table cellpadding="0" cellspacing="0" width="100%" style="max-width:600px; background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 20px rgba(0,0,0,0.1);">

                    <!-- HEADER -->
                    <tr>
                        <td align="center" style="
                            background: linear-gradient(135deg, #b91c1c, #ef4444);
                            padding: 30px 20px;
                            color: white;
                        ">
                            <h1 style="margin:0; font-size:24px;">
                                RedStreet E-Commerce Ledger
                            </h1>

                            <p style="margin:8px 0 0; font-size:14px; opacity:0.9;">
                                SNEAKER SALES ANALYTICS
                            </p>
                        </td>
                    </tr>

                    <!-- BODY -->
                    <tr>
                        <td style="padding:30px 35px; font-size:15px; color:#333;">

                            <h2 style="margin-top:0; font-size:22px; color:#b91c1c;">
                                Welcome, {{ $name }}!
                            </h2>

                            <p style="line-height:1.6;">
                                Your administrator has created an account for you on
                                <strong>RedStreet E-Commerce Ledger</strong>.
                            </p>

                            <p style="line-height:1.6;">
                                Below are your temporary login details:
                            </p>

                            <table cellpadding="0" cellspacing="0" width="100%" style="margin:20px 0;">
                                <tr>
                                    <td style="padding:12px 15px; background:#f7f7f7; border-radius:8px; border:1px solid #e0e0e0;">
                                        <p style="margin:0; font-size:14px;">
                                            <strong>Email:</strong> {{ $email }}
                                        </p>
                                        <p style="margin:8px 0 0; font-size:14px;">
                                            <strong>Temporary Password:</strong> {{ $password }}
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <p style="line-height:1.6;">
                                For your security, please update your password immediately after logging in.
                            </p>

                            <div style="text-align:center; margin:30px 0;">
                                <a href="http://localhost:5173/login" target="_blank"
                                   style="
                                       background:#b91c1c;
                                       color:white;
                                       padding:12px 25px;
                                       border-radius:8px;
                                       font-weight:bold;
                                       text-decoration:none;
                                       display:inline-block;
                                   ">
                                    Go to Login Page
                                </a>
                            </div>

                            <p style="line-height:1.6;">
                                If you did not expect this account, please contact your administrator.
                            </p>

                        </td>
                    </tr>

                    <!-- FOOTER -->
                    <tr>
                        <td align="center" style="
                            background:#f8f8f8;
                            padding:20px;
                            font-size:12px;
                            color:#777;
                            border-top:1px solid #e6e6e6;
                        ">
                            © {{ date('Y') }} RedStreet E-Commerce Ledger<br>
                            This is an automated email – please do not reply.
                        </td>
                    </tr>

                </table>

            </td>
        </tr>
    </table>

</body>
</html>
