// Build the reference and four-angle review page from on-disk renders.
// Usage: swift Proof.swift path/to/model-dir path/to/refs path/to/render-dir
import AppKit
import Foundation
let args = CommandLine.arguments
let dir = URL(fileURLWithPath:args[1])
let id = dir.lastPathComponent
let title = id.replacingOccurrences(of: "_", with: " ").capitalized
let num = ["matron_clutch":"701", "dame_pitch":"705", "granny_tatter":"711", "lank":"714", "madam_lining":"717", "murmur":"718", "calla_stare":"719"][id]!
let file = try Data(contentsOf:dir.appendingPathComponent("metrics.json"))
let stats = try JSONSerialization.jsonObject(with:file) as! [String:Any]
let measurements = (stats["display_mm"] as! [NSNumber]).map{String(format:"%.1f",$0.doubleValue)}.joined(separator:"  ×  ")
let triangles = (stats["triangles"] as! NSNumber).intValue
let shells = stats["shells"] as! NSNumber
let formatter = NumberFormatter()
formatter.numberStyle = .decimal
let count = formatter.string(from:NSNumber(value:triangles))!
let w=2792, h=824
let bitmap = NSBitmapImageRep(bitmapDataPlanes:nil, pixelsWide:w, pixelsHigh:h, bitsPerSample:8, samplesPerPixel:4, hasAlpha:true, isPlanar:false, colorSpaceName:.deviceRGB, bytesPerRow:0,bitsPerPixel:0)!
let ctx = NSGraphicsContext(bitmapImageRep:bitmap)!
NSGraphicsContext.current=ctx
let beige = NSColor(calibratedRed:.init(0.966),green:0.935,blue:0.866,alpha:1)
let gold = NSColor(calibratedRed:0.99,green:0.746,blue:0.399,alpha:1)
let pale = NSColor(calibratedRed:0.68,green:0.73,blue:0.79,alpha:1)
let dim = NSColor(calibratedRed:0.22,green:0.25,blue:0.30,alpha:1)
NSColor(calibratedRed:0.07,green:0.08,blue:0.12,alpha:1).setFill()
NSRect(x:0,y:0,width:w,height:h).fill()
func label(_ text:String, _ x:Int, _ y:Int, _ size:CGFloat, _ color:NSColor, _ weight:NSFont.Weight = .medium,_ mono:Bool=false) {
    let font = mono ? NSFont.monospacedSystemFont(ofSize:size,weight:weight) : NSFont.systemFont(ofSize:size,weight:weight)
    let at:[NSAttributedString.Key:Any] = [.font:font,.foregroundColor:color]
    (text as NSString).draw(at:NSPoint(x:x,y:y),withAttributes:at)
}
label("BOPIS    /    SPLIT GRINS    /    CABINET 13",48,771,19,gold,.semibold,true)
label(title,45,697,57,beige,.bold)
label("GALLERY  " + num,1452,761,19,pale,.medium,true)
label("\(count)  triangles     ·     \(shells)  shells     ·     1  material",1452,714,26,beige,.medium)
label("DISPLAY SIZE     /     W × H × D",2225,761,19,pale,.medium,true)
label(measurements+"  mm",2225,714,26,beige,.medium,true)
let labels=["Original Gallery plate","Front","Three-quarter","Profile","Rear three-quarter"]
let refs = ["\(args[2])/\(id).jpg"]+["0","36","90","-154"].map{"\(args[3])/\($0).png"}
for (i,name) in labels.enumerated() {
    let left=48+i*542
    let photo = NSImage(contentsOfFile:refs[i])!
    ctx.imageInterpolation = .high
    photo.draw(in:NSRect(x:left,y:146,width:528,height:528),from:.zero,operation:.sourceOver,fraction:1)
    label(name,left,94,27,beige,.semibold)
}
dim.setFill()
NSRect(x:48,y:72,width:w-96,height:2).fill()
label("DISPLAY STUDY     /     "+id+".glb",48,27,20,gold,.medium,true)
label("Y up     •     Front +Z     •     Opaque PBR     •     4 embedded 1024 × 1024 maps",1650,25,24,pale)
ctx.flushGraphics()
try bitmap.representation(using:.png,properties:[:])!.write(to:dir.appendingPathComponent("proof_sheet.png"))
