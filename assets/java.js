const apiURL = "https://mindicador.cl/api/";
const btnBuscar = document.querySelector("#btnBuscar");
const resultado = document.querySelector("#resultado");
const errorDOM = document.querySelector("#error");
let myChart = null; 


async function getMonedas() {
    try {
        const res = await fetch(apiURL);
        if (!res.ok) throw new Error("No se pudo conectar con la API de indicadores");
        const data = await res.json();
        return data;
    } catch (e) {
        errorDOM.innerHTML = `⚠️ Hubo un problema: ${e.message}`;
        return null;
    }
}


async function getHistorial(moneda) {
    try {
        const res = await fetch(`${apiURL}${moneda}`);
        const data = await res.json();
      
        return data.serie.slice(0, 10).reverse();
    } catch (e) {
        errorDOM.innerHTML = `⚠️ Error al cargar el historial: ${e.message}`;
    }
}


async function renderGrafico(moneda) {
    const historial = await getHistorial(moneda);
    if (!historial) return;

    const labels = historial.map((dia) => dia.fecha.split("T")[0]);
    const valores = historial.map((dia) => dia.valor);

    const ctx = document.getElementById("myChart").getContext("2d");

  
    if (myChart) {
        myChart.destroy();
    }

    myChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: `Historial últimos 10 días (${moneda.toUpperCase()})`,
                borderColor: "rgb(255, 99, 132)",
                backgroundColor: "rgba(255, 99, 132, 0.2)",
                data: valores,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}


btnBuscar.addEventListener("click", async () => {
    const monto = document.querySelector("#monto").value;
    const monedaSeleccionada = document.querySelector("#moneda").value;

  
    errorDOM.innerHTML = "";
    
    if (!monto || monto <= 0) {
        alert("Por favor, ingrese un monto válido mayor a 0");
        return;
    }

    const datos = await getMonedas();

    if (datos) {
        const valorMoneda = datos[monedaSeleccionada].valor;
        const conversion = (monto / valorMoneda).toFixed(2);
        
        resultado.innerHTML = `Resultado: $${conversion}`;
        
  
        renderGrafica(monedaSeleccionada);
    }
});