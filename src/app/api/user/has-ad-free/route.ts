import { respData, respErr } from '@/shared/lib/resp';
import { userHasAdFreeAccess } from '@/shared/models/ad-free';
import { getUserInfo } from '@/shared/models/user';

export async function POST() {
  try {
    const user = await getUserInfo();
    if (!user?.id) {
      return respData({ adFree: false });
    }

    const adFree = await userHasAdFreeAccess(user.id);
    return respData({ adFree });
  } catch (e: any) {
    console.log('has-ad-free failed:', e);
    return respErr(e?.message || 'check ad-free failed');
  }
}
