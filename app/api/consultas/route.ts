import { saveInquiry } from '@/lib/inquiries';

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded'))
    return Response.json({ error: 'Formato incorrecto.' }, { status: 415 });
  if (Number(request.headers.get('content-length')) > 16384)
    return Response.json({ error: 'La consulta es demasiado larga.' }, { status: 413 });
  try {
    const error = saveInquiry(await request.formData());
    return Response.json({ error }, { status: error ? 400 : 201 });
  } catch {
    return Response.json({ error: 'No pudimos guardar la consulta. Intentá de nuevo.' }, { status: 500 });
  }
}
