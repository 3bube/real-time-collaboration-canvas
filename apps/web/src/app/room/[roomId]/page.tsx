import { redirect } from 'next/navigation';
import RoomCanvas from '@/components/room/RoomCanvas';
import { auth } from '@/auth';
import type { AppPageProps } from '@/types/AppPageProps';

type RoomPageProps = AppPageProps<{ roomId: string }>;

export default async function RoomPage({ params }: RoomPageProps) {
  const { roomId } = await params;
  const session = await auth();

  if (!session?.user?.id || !session.backendToken) {
    redirect(`/room/${roomId}/join`);
  }

  return (
    <RoomCanvas
      roomId={roomId}
      currentUserId={session.user.id}
      currentUsername={session.user.username}
      currentUserColor={session.user.color ?? 'teal'}
      backendToken={session.backendToken}
    />
  );
}
