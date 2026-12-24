import { saveInquiry } from '@/lib/inquiries';

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded'))
    return Response.json({ error: 'Formato incorrecto.' }, { status: 415 });
  if (Number(request.headers.get('content-length')) > 16384)
    return Response.json({ error: 'La consulta es demasiado larga.' }, { status: 413 });
  try {
    const result = saveInquiry(await request.formData());
    if (typeof result === 'string') return Response.json({ error: result }, { status: 400 });
    return Response.json({ error: null, demoRow: result }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ error: 'No pudimos guardar la consulta. Intentá de nuevo.' }, { status: 500 });
  }
}
