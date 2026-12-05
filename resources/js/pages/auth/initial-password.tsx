import { Form, Head } from '@inertiajs/react';
import { update } from '@/routes/initial-password';

export default function InitialPassword() {
    return (
        <div className="space-y-6">
            <Head title="Change your password" />
            <h1 className="text-2xl font-bold">Change your password</h1>
            <p>Choose a new password before continuing.</p>
            <Form
                {...update.form()}
                resetOnSuccess={[
                    'current_password',
                    'password',
                    'password_confirmation',
                ]}
                className="space-y-4"
            >
                {({ errors, processing }) => (
                    <>
                        {(
                            [
                                ['current_password', 'Temporary password'],
                                ['password', 'New password'],
                                [
                                    'password_confirmation',
                                    'Confirm new password',
                                ],
                            ] as const
                        ).map(([field, label]) => (
                            <label key={field} className="block space-y-1">
                                <span>{label}</span>
                                <input
                                    name={field}
                                    type="password"
                                    required
                                    autoComplete={
                                        field === 'current_password'
                                            ? 'current-password'
                                            : 'new-password'
                                    }
                                    className="block w-full rounded-md border bg-background p-2"
                                />
                                {errors[field] && (
                                    <span className="text-sm text-destructive">
                                        {errors[field]}
                                    </span>
                                )}
                            </label>
                        ))}
                        <button
                            disabled={processing}
                            className="w-full rounded-md bg-primary p-2 text-primary-foreground"
                        >
                            Change password
                        </button>
                    </>
                )}
            </Form>
        </div>
    );
}
