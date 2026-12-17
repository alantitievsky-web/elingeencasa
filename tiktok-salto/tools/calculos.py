"""Verificación de los números del guion (¿qué pasa si todos saltamos a la vez?)."""
import math

g = 9.81                 # m/s²
N = 8.2e9                # población mundial (ONU, 2025: ~8,200 millones)
m_prom = 60.0            # kg, peso promedio aproximado (incluye niños)
M_tierra = 5.972e24      # kg
h = 0.5                  # m, altura del salto
atomo = 1e-10            # m, diámetro típico de un átomo (~0.1 nm)
proton = 1.7e-15         # m, diámetro de un protón

m_total = N * m_prom
v = math.sqrt(2 * g * h)                 # velocidad de despegue
v_tierra = m_total * v / M_tierra        # conservación del momento
d_tierra = m_total * h / M_tierra        # el centro de masa no se mueve: M·d = m·h
t_vuelo = 2 * v / g
E = m_total * g * h                      # energía total del aterrizaje

print(f"Masa humana total : {m_total:.3e} kg  (~{m_total/1e9:.0f} mil millones de kg)")
print(f"Masa de la Tierra : {M_tierra:.3e} kg  (= {M_tierra/1e24:.1f} cuatrillones en escala larga = billones de billones)")
print(f"Tierra / humanos  : {M_tierra/m_total:.2e} veces  (~{M_tierra/m_total/1e12:.0f} billones de veces)")
print(f"Velocidad despegue: {v:.2f} m/s = {v*3.6:.1f} km/h ; tiempo en el aire {t_vuelo:.2f} s")
print(f"Retroceso Tierra  : {v_tierra:.2e} m/s")
print(f"Desplazamiento    : {d_tierra:.2e} m = {d_tierra*1e15:.0f} femtómetros")
print(f"  vs átomo (0.1 nm): {atomo/d_tierra:,.0f} veces más pequeño que un átomo")
print(f"  vs protón        : {d_tierra/proton:.0f} veces el diámetro de un protón")
print(f"Energía aterrizaje: {E:.2e} J = {E/4.184e12:.2f} kilotones de TNT (repartidos por todo el planeta)")
