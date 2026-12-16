import Foundation
import CoreGraphics
import ImageIO

struct Picture: Decodable { let path: String; let crop: [Int] }
struct Sheet: Decodable { let name: String; let files: [Picture] }
let sheets = try JSONDecoder().decode([Sheet].self, from: FileHandle.standardInput.readDataToEndOfFile())
for sheet in sheets {
  let context = CGContext(data: nil, width:1536, height:1536, bitsPerComponent:8, bytesPerRow:0,
    space:CGColorSpace(name:CGColorSpace.sRGB)!, bitmapInfo:CGImageAlphaInfo.noneSkipLast.rawValue)!
  context.setFillColor(red:0.98,green:0.94,blue:0.83,alpha:1)
  context.fill(CGRect(x:0,y:0,width:1536,height:1536))
  context.interpolationQuality = .high
  for (i, item) in sheet.files.enumerated() {
    autoreleasepool {
      let url = URL(fileURLWithPath:item.path) as CFURL
      let options = [kCGImageSourceCreateThumbnailFromImageAlways:true, kCGImageSourceThumbnailMaxPixelSize:480] as CFDictionary
      guard let source = CGImageSourceCreateWithURL(url, nil), let thumb = CGImageSourceCreateThumbnailAtIndex(source,0,options) else { fatalError(item.path) }
      let a = item.crop, sx = CGFloat(thumb.width)/CGFloat(a[0]+a[2]), sy = CGFloat(thumb.height)/CGFloat(a[1]+a[3])
      let bounds = CGRect(x:CGFloat(a[0])*sx,y:CGFloat(a[1])*sy,width:CGFloat(a[2])*sx,height:CGFloat(a[3])*sy)
      let image = thumb.cropping(to:bounds) ?? thumb
      context.draw(image,in:CGRect(x:(i%8)*192,y:(7-i/8)*192,width:192,height:192))
    }
  }
  let data = NSMutableData()
  let output = CGImageDestinationCreateWithData(data, "public.png" as CFString, 1, nil)!
  CGImageDestinationAddImage(output, context.makeImage()!, nil)
  precondition(CGImageDestinationFinalize(output))
  let p = Process()
  p.executableURL = URL(fileURLWithPath:"/usr/bin/env")
  p.arguments = ["cwebp","-quiet","-q","92","-m","3","-o","prints/"+sheet.name+".webp","--","-"]
  let stream = Pipe()
  p.standardInput = stream
  try p.run()
  try stream.fileHandleForWriting.write(contentsOf: data as Data)
  try stream.fileHandleForWriting.close()
  p.waitUntilExit()
  precondition(p.terminationStatus == 0)
  print(sheet.name, sheet.files.count)
}
