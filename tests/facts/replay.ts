export type Answer = { status?: number; headers?: Record<string, string>; body: unknown };

/** Stands in for the network: answers each address as GitHub did. */
export function replay(answers: Record<string, Answer>): typeof fetch {
  return async (address) => {
    const answer = answers[String(address)];
    if (!answer) throw new Error(`There is no recorded answer for ${address}`);
    const { status = 200, headers = {}, body } = answer;
    return Response.json(body, { status, headers });
  };
}
