import { withAuth, AuthProps } from "@/lib/withAuth";
import { AppLayout } from "@/components/AppLayout";
import { GetServerSideProps } from "next";
import Head from "next/head";

interface ProfileProps extends AuthProps {
  serverTime: string;
}

export default function Profile({ user, serverTime }: ProfileProps) {
  return (
    <AppLayout user={user}>
      <Head>
        <title>Panel de Control - Perfil</title>
      </Head>
      <div className="max-w-2xl mx-auto">
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold">Perfil de Usuario</h1>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Email
              </label>
              <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                {user.email}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                ID de Usuario
              </label>
              <p className="mt-1 text-sm text-gray-900 dark:text-gray-100 font-mono">
                {user.id}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Hora del Servidor (cuando se renderizó la página)
              </label>
              <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                {serverTime}
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

// Example of using withAuth with custom getServerSideProps
const customGetServerSideProps: GetServerSideProps = async (context) => {
  // You can add any additional server-side logic here
  const serverTime = new Date().toISOString();

  return {
    props: {
      serverTime,
    },
  };
};

export const getServerSideProps = withAuth(customGetServerSideProps);
