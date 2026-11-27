export async function onRequest(context) {
  const { STEAM_API_KEY, STEAM_ID } = context.env;

  if (!STEAM_API_KEY || !STEAM_ID) {
    return new Response(JSON.stringify({ error: 'Missing env vars' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const host = 'api.steampowered.com';
    const path = '/ISteamUser/GetPlayerSummaries/v2/';
    const url = `https://${host}${path}?key=${STEAM_API_KEY}&steamids=${STEAM_ID}`;

    const res = await fetch(url);
    const data = await res.json();
    const player = data?.response?.players?.[0];

    if (!player) {
      return new Response(JSON.stringify({ online: false }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const statusMap = {
      0: 'Не в сети',
      1: 'В сети',
      2: 'Не беспокоить',
      3: 'Нет на месте',
      4: 'Спит',
      5: 'Хочет обменяться',
      6: 'Хочет играть',
    };

    const payload = {
      name: player.personaname,
      avatar: player.avatarfull,
      state: player.personastate,
      statusText: player.gameextrainfo
        ? `Играет в ${player.gameextrainfo}`
        : statusMap[player.personastate] || 'Не в сети',
      game: player.gameextrainfo || null,
      profileUrl: player.profileurl,
    };

    return new Response(JSON.stringify(payload), {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 's-maxage=30',
      },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Failed to fetch Steam' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
