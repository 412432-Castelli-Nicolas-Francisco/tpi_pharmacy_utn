export async function fetchGet(url, token){
  const response = await fetch(
    url,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
    const data = await response.json();
    return data;
}



export async function fetchPost(url, datos){
  const response = await fetch(
    url,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
        
        },
        body: JSON.stringify(datos),
    }   
    );
    const data = await response.json();
    return data;
}

