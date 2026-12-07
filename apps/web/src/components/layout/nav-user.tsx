import Image from 'next/image';

export interface NavUser {
  name?: string | null;
  username?: string | null;
  image?: string | null;
}

export function displayNameOf(user: NavUser): string {
  return user.name ?? user.username ?? 'Account';
}

export function UserAvatar({ user, size = 32 }: { user: NavUser; size?: number }) {
  if (user.image) {
    return (
      <Image
        src={user.image}
        alt=""
        width={size}
        height={size}
        className="rounded-full"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      className="flex items-center justify-center rounded-full bg-brand"
      style={{ width: size, height: size }}
    >
      <span className="text-white text-xs font-semibold">
        {displayNameOf(user).charAt(0).toUpperCase()}
      </span>
    </div>
  );
}

export const loginButtonClass = 'bg-brand hover:bg-blue-600 text-white border-0';
