 let carrito = []; // estado del carrito en el cliente

        //cargar el catalogo al abrir la página
        async function cargarCatalogo() {
            try {
                // peticion remota al servidor Eclipse
                const response = await fetch('http://localhost:8080/api/productos');
                const productos = await response.json();
                
                const contenedor = document.getElementById('contenedor-productos');
                contenedor.innerHTML = ''; // limpiamos el texto de carga

                productos.forEach(prod => {
                    contenedor.innerHTML += `
                        <div class="producto-card">
                            <div>
                                <strong>${prod.nombre}</strong><br>
                                Precio: $${prod.precio.toFixed(2)}
                            </div>
                            <button onclick="agregarAlCarrito(${prod.id}, '${prod.nombre}', ${prod.precio})">Agregar</button>
                        </div>
                    `;
                });
            } catch (error) {
                mostrarMensaje('Error al conectar con el servidor.', 'error');
            }
        }

        //logica para agregar al carrito local
        function agregarAlCarrito(id, nombre, precio) {
            let item = carrito.find(i => i.idProducto === id);
            if (item) {
                item.cantidad++;
            } else {
                //la estructura coincide exactamente con ItemCarrito.java
                carrito.push({ idProducto: id, nombre: nombre, cantidad: 1, precioUnitario: precio });
            }
            actualizarVistaCarrito();
        }

        //dibujar el carrito en pantalla
        function actualizarVistaCarrito() {
            const contenedor = document.getElementById('contenedor-carrito');
            let total = 0;

            if (carrito.length === 0) {
                contenedor.innerHTML = '<p>El carrito está vacío.</p>';
            } else {
                contenedor.innerHTML = '';
                carrito.forEach(item => {
                    let subtotal = item.cantidad * item.precioUnitario;
                    total += subtotal;
                    contenedor.innerHTML += `
                        <div class="carrito-item">
                            <span>${item.cantidad}x ${item.nombre}</span>
                            <span>$${subtotal.toFixed(2)}</span>
                        </div>
                    `;
                });
            }
            document.getElementById('total-precio').innerText = total.toFixed(2);
        }

        //enviar el carrito al servidor
        async function enviarOrden() {
            if (carrito.length === 0) {
                mostrarMensaje("No puedes enviar un carrito vacío.", "error");
                return;
            }

            try {
                const response = await fetch('http://localhost:8080/api/carrito', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(carrito)
                });
                
                //recibimos la respuestaOrden.java
                const resultado = await response.json();

                if (resultado.exito) {
                    mostrarMensaje(resultado.mensaje, 'exito');
                    carrito = []; //vaciamos el carrito tras comprar
                    actualizarVistaCarrito();
                } else {
                    mostrarMensaje(resultado.mensaje, 'error'); //ejemplo sin inventario
                }
            } catch (error) {
                mostrarMensaje('Error al procesar la compra.', 'error');
            }
        }

        //funcion para mostrar mensajes graficos
        function mostrarMensaje(texto, tipo) {
            const divMensaje = document.getElementById('mensaje-grafico');
            divMensaje.innerText = texto;
            divMensaje.className = tipo;
            divMensaje.style.display = 'block';

            //ocultar el mensaje despues de 4 segundos
            setTimeout(() => { divMensaje.style.display = 'none'; }, 4000);
        }

        //ejecutar carga inicial
        cargarCatalogo();