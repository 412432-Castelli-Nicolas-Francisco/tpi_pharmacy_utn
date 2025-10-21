# 🧩 Trabajo Práctico Integrador

## 🎯 Objetivos

El siguiente trabajo práctico tiene por objetivos:

- Integrar los conocimientos y habilidades prácticas adquiridas en las unidades de la asignatura.  
- Reforzar las destrezas necesarias para resolver una situación problemática utilizando la **programación orientada a objetos con C#**, incorporando conceptos de **POO avanzada** y de **aplicaciones cliente-servidor** mediante el desarrollo de una **Web API**.  
- Modelar una abstracción de datos sobre el dominio propuesto aplicando **patrones de diseño** y **buenas prácticas de programación**.  
- Diseñar e integrar una **interfaz Web** utilizando las tecnologías **HTML, CSS y JavaScript** que consuma una capa de servicios publicada como **WebAPI**.

---

## 🧠 Enunciado

Tomando como dominio de problema los dominios analizados en la asignatura **Laboratorio de Computación II** o bien uno de los **6 ejercicios modelos** enunciados en la guía `TUP_2C_PII_GUI_U1_POOAvanzada`, se pide:

### 📁 Estructura de la solución

Construir una solución con **Visual Studio** que contenga **dos proyectos principales**:

---

### 🔹 Proyecto 1: Librería de código (Class Library)

- Modelar la **lógica de la aplicación** solicitada.  
- Incluir tanto el **acceso a datos** como las **reglas de negocio** del caso analizado.

---

### 🔹 Proyecto 2: Aplicación Web (Frontend)

Implementar el modelo de objetos diseñado. La interfaz gráfica deberá incluir:

#### 🏠 Inicio
- Página de inicio con una descripción corta del trabajo.  
- Opción para **ingresar al sitio como usuario autenticado**.

#### 🔐 Login
- Página de login que **valide las credenciales del usuario** al correr la aplicación.

#### 💻 Página principal (usuario logueado)
Debe contener un **menú de opciones** con los siguientes ítems:

- **Soporte:** con un subítem que permita acceder al **ABMC** (Alta, Baja, Modificación, Consulta) de la tabla de soporte (dependerá del caso).  
- **Transacción:** con un subítem que permita consultar la **tabla maestro** y realizar operaciones de **alta, modificación y baja**.  
- **Dashboard:** que muestre información **sumarizada** relacionada con la transacción desde la página principal.  
- **Acerca de:** con un subítem que muestre la **información de los responsables** del desarrollo de la solución.

---

### 🔹 Proyecto 3: Web API

- Exponer todos los **servicios necesarios** para que el proyecto Web funcione correctamente.  

---

### 🗄️ Modelo de Datos

- Generar un **Modelo E-R** para crear la base de datos.  
- Incluir al menos una **tabla de usuarios** para autenticación.  
- Configurar las **dependencias necesarias** entre los proyectos dentro de la solución.

---

## 🌐 Repositorio

- Subir el proyecto completo a un **repositorio público** en **GitHub**.  

---

## ⭐ Puntos adicionales

- Uso de **JWT (JSON Web Token)** para autenticación y autorización de usuarios.  
- Presentación de un **video explicativo** que documente las funcionalidades expuestas en el proyecto.

---

## 📅 Condiciones de entrega

- Trabajo **grupal**, con un **máximo de 6 integrantes**.  
- Compartir una **URL del repositorio GitHub** donde se pueda acceder a la solución.  
- La **conformación de los grupos** y el **dominio del problema** serán acordados con los docentes.  
- **Plazo máximo de entrega:** las **dos últimas semanas de clases**, en los horarios habituales de cada curso.  
- En instancia de **recuperatorios**, se podrá presentar una **segunda oportunidad** en caso de no haber aprobado en la primera instancia.  
- Las consultas podrán realizarse **durante las clases restantes** en los horarios habituales.

---

## 💪 ¡Éxito a todos!
