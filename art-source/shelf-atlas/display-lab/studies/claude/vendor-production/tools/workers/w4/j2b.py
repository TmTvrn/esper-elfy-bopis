from w4lib import *
j=Job('gear/blueberry-current-sail-racer')
j.outputs=['face.png','mark.png']
j.type({"badge":{"shape":"none"},"padding":20,
 "lines":[{"text":"Blueberry","font":"Inter Display","weight":900,"italic":True,"size":110,"tracking":-0.01,"case":"as-is","fill":"#2a3fbf","outline":{"color":"#ffffff","width":10},"round":3},
          {"text":"Current","font":"Inter Display","weight":900,"italic":True,"size":110,"tracking":0.0,"case":"as-is","fill":"#1a96b4","outline":{"color":"#ffffff","width":10},"round":3,"gap":4},
          {"text":"Split-hull sail racer","font":"Inter","weight":700,"size":30,"tracking":0.16,"case":"upper","fill":"#5b3fc4","gap":22}],
 "mark_lines":2,"source":{"board":"water","prompt":"gear/blueberry-current-sail-racer.txt","proposed_use":"Blueberry Current split-hull sail racer","files":[j.mrel],
 "notes":"Master letters a hand-drawn glossy script; no open script face is installed, so the editable type uses Inter Display Black Italic in the two script colours. The descriptor line is added from the queue title; the master prints none."}})
j.proof()
