const API_URL = "/api/status";
let cpuChart, trafficChart, memoryChart;

async function updateData() {
  try {
    const res = await fetch(API_URL);
    const data = await res.json();

    if (data.error) {
      document.getElementById("status").innerHTML = `Помилка: ${data.error}`;
      return;
    }

    document.getElementById("status").innerHTML = `
      <strong>${data.board}</strong> | Uptime: ${data.uptime}<br>
      CPU: ${data.cpu_load}% | RAM: ${data.free_memory_mb}/${data.total_memory_mb} MB
    `;

    // CPU
    if (!cpuChart) {
      cpuChart = new Chart(document.getElementById("cpuChart"), {
        type: 'doughnut',
        data: { datasets: [{ data: [data.cpu_load, 100 - data.cpu_load], backgroundColor: ['#e74c3c','#2ecc71'] }] },
        options: { cutout: '70%', responsive: true }
      });
    } else {
      cpuChart.data.datasets[0].data = [data.cpu_load, 100 - data.cpu_load];
      cpuChart.update('quiet');
    }

    // Memory
    const used = data.total_memory_mb - data.free_memory_mb;
    if (!memoryChart) {
      memoryChart = new Chart(document.getElementById("memoryChart"), {
        type: 'doughnut',
        data: { datasets: [{ data: [used, data.free_memory_mb], backgroundColor: ['#f39c12','#3498db'] }] },
        options: { cutout: '70%', responsive: true }
      });
    } else {
      memoryChart.data.datasets[0].data = [used, data.free_memory_mb];
      memoryChart.update('quiet');
    }

    // Traffic
    const wan = data.interfaces[0] || { rx_mb: 0, tx_mb: 0 };
    if (!trafficChart) {
      trafficChart = new Chart(document.getElementById("trafficChart"), {
        type: 'bar',
        data: { labels: ['RX', 'TX'], datasets: [{ data: [wan.rx_mb, wan.tx_mb], backgroundColor: ['#3498db','#e67e22'] }] },
        options: { responsive: true, plugins: { legend: { display: false } } }
      });
    } else {
      trafficChart.data.datasets[0].data = [wan.rx_mb, wan.tx_mb];
      trafficChart.update('quiet');
    }

  } catch (err) {
    document.getElementById("status").innerHTML = "Офлайн";
  }
}

setInterval(updateData, 5000);
updateData();