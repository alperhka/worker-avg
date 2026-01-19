export async function getServerData(url){
    const res = await fetch(url);
    if (!res.ok)  throw new Error(`Fehler beim server request:  ${res.status}`);
    return await res.json();
    }


