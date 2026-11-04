import React from 'react';

export default function RoleSelector({ roleType, setRoleType }) {
    return (
        <div className="fieldset p-0">
            <label className="fieldset-legend font-semibold text-base-content/80 select-none">Saya mendaftar sebagai:</label>
            <div className="grid grid-cols-2 gap-4">
                <button
                    type="button"
                    onClick={() => setRoleType('student')}
                    className={`btn rounded-md text-sm font-bold text-center transition-all duration-200 ${
                        roleType === 'student'
                            ? 'btn-neutral'
                            : 'btn-ghost'
                    }`}
                >
                    Student
                </button>
                <button
                    type="button"
                    onClick={() => setRoleType('teacher')}
                    className={`btn rounded-md text-sm font-bold text-center transition-all duration-200 ${
                        roleType === 'teacher'
                            ? 'btn-neutral'
                            : 'btn-ghost'
                    }`}
                >
                    Teacher
                </button>
            </div>
        </div>
    );
}
