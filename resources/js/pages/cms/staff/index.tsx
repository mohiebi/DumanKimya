import { Form, Head } from '@inertiajs/react';
import { store, update } from '@/routes/cms/staff';

type Staff = {
    id: number;
    name: string;
    email: string;
    cms_role: 'admin' | 'editor';
    email_verified_at: string | null;
};

export default function StaffIndex({ staff }: { staff: Staff[] }) {
    return (
        <div className="w-full min-w-0 space-y-8 p-4 sm:p-6">
            <Head title="Staff" />
            <div>
                <h1 className="text-2xl font-bold">Staff</h1>
                <p className="text-muted-foreground">
                    Create accounts and manage roles.
                </p>
            </div>
            <Form
                {...store.form()}
                resetOnSuccess
                className="grid gap-3 rounded-lg border p-5 md:grid-cols-4"
            >
                {({ errors, processing }) => (
                    <>
                        <label className="block">
                            Name
                            <input
                                required
                                name="name"
                                className="mt-1 block w-full rounded-md border bg-background p-2"
                            />
                            {errors.name && (
                                <span className="text-destructive">
                                    {errors.name}
                                </span>
                            )}
                        </label>
                        <label className="block">
                            Email
                            <input
                                required
                                type="email"
                                name="email"
                                className="mt-1 block w-full rounded-md border bg-background p-2"
                            />
                            {errors.email && (
                                <span className="text-destructive">
                                    {errors.email}
                                </span>
                            )}
                        </label>
                        <label className="block">
                            Role
                            <select
                                name="role"
                                className="mt-1 block w-full rounded-md border bg-background p-2"
                            >
                                <option value="editor">Editor</option>
                                <option value="admin">Admin</option>
                            </select>
                        </label>
                        <button
                            disabled={processing}
                            className="self-end rounded-md bg-primary p-2 text-primary-foreground"
                        >
                            Add staff member
                        </button>
                    </>
                )}
            </Form>
            <div className="divide-y rounded-lg border">
                {staff.map((user) => (
                    <div
                        key={user.id}
                        className="flex flex-wrap items-center justify-between gap-4 p-4"
                    >
                        <div>
                            <p className="font-bold">{user.name}</p>
                            <p className="text-sm text-muted-foreground">
                                {user.email} ·{' '}
                                {user.email_verified_at
                                    ? 'Verified'
                                    : 'Unverified'}
                            </p>
                        </div>
                        <Form
                            {...update.form(user.id)}
                            className="flex items-center gap-2"
                        >
                            {({ errors, processing }) => (
                                <>
                                    <select
                                        name="role"
                                        defaultValue={user.cms_role}
                                        aria-label={`Role for ${user.name}`}
                                        className="rounded-md border bg-background p-2"
                                    >
                                        <option value="editor">Editor</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                    <button
                                        disabled={processing}
                                        className="rounded-md border px-3 py-2"
                                    >
                                        Save
                                    </button>
                                    {errors.role && (
                                        <span
                                            role="alert"
                                            className="text-destructive"
                                        >
                                            {errors.role}
                                        </span>
                                    )}
                                </>
                            )}
                        </Form>
                    </div>
                ))}
            </div>
        </div>
    );
}
