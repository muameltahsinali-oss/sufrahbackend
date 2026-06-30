import AuthSplitLayout from "../../components/auth/AuthSplitLayout";
import AuthGoogleProvider from "../../components/auth/AuthGoogleProvider";

export default function AuthLayout({ children }) {
  return (
    <AuthGoogleProvider>
      <AuthSplitLayout>{children}</AuthSplitLayout>
    </AuthGoogleProvider>
  );
}
