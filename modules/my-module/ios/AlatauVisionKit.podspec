Pod::Spec.new do |s|
  s.name           = 'AlatauVisionKit'
  s.version        = '1.0.0'
  s.summary        = 'On-device Core ML detection for Alatau Smart'
  s.description    = 'Local Expo module that runs Core ML object detection for the blind-assist flow in Alatau Smart.'
  s.author         = ''
  s.homepage       = 'https://github.com/Aksuiekbro/alatau-smart-mobile'
  s.platforms      = {
    :ios => '15.1',
    :tvos => '15.1'
  }
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.swift_version = '5.9'

  # Swift/Objective-C compatibility
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
  }

  s.source_files = "**/*.{h,m,mm,swift,hpp,cpp}"
  s.preserve_paths = ["Models/yolo26n.mlmodelc"]
  s.resource_bundles = {
    'AlatauVisionKitModels' => ['Models/yolo26n.mlmodelc']
  }
end
