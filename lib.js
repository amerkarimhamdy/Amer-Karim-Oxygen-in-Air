(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AirOxygen = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var M_O2 = 32;
  var M_FE = 55.85;
  var MOLAR_VOLUME = 24;   // dm3 per mol at room conditions

  function num(v, name) {
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('قيمة غير صالحة: ' + name);
    return v;
  }

  function positive(v, name) {
    num(v, name);
    if (v <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return v;
  }

  function percentage(v) {
    num(v, 'النسبة');
    if (v <= 0 || v >= 100) throw new Error('النسبة لازم تكون أكبر من صفر وأقل من 100');
    return v;
  }

  // the percentage of oxygen from the volume the air lost
  function fromVolumeChange(startVolume, finalVolume) {
    positive(startVolume, 'الحجم الابتدائي');
    num(finalVolume, 'الحجم النهائي');
    if (finalVolume < 0) throw new Error('الحجم النهائي لازم يكون موجب أو صفر');
    if (finalVolume > startVolume) throw new Error('الحجم زاد، وده مش ممكن في تجربة بتشيل الأكسجين');
    if (finalVolume === startVolume) throw new Error('مفيش تغير في الحجم، فمفيش أكسجين اتشال');
    var used = startVolume - finalVolume;
    return {
      oxygenVolume: used,
      percent: used / startVolume * 100,
      startVolume: startVolume,
      finalVolume: finalVolume
    };
  }

  // the oxygen in a volume of air, its moles and its mass
  function oxygenIn(airVolume, percent) {
    positive(airVolume, 'حجم الهوا');
    percentage(percent);
    var volume = airVolume * percent / 100;
    var moles = volume / MOLAR_VOLUME;
    return { oxygenVolume: volume, moles: moles, mass: moles * M_O2, airVolume: airVolume, percent: percent };
  }

  // 4 Fe + 3 O2 -> 2 Fe2O3 : the iron that removes the oxygen from a volume of air
  function ironFor(airVolume, percent) {
    var o = oxygenIn(airVolume, percent);
    var molesFe = o.moles * 4 / 3;
    return {
      oxygenVolume: o.oxygenVolume,
      molesOxygen: o.moles,
      molesIron: molesFe,
      massIron: molesFe * M_FE,
      massOxygen: o.mass
    };
  }

  // the percentage that a known mass of iron would account for, for planning an experiment
  function percentForIron(airVolume, ironMass) {
    positive(airVolume, 'حجم الهوا');
    positive(ironMass, 'كتلة الحديد');
    var molesFe = ironMass / M_FE;
    var molesO2 = molesFe * 3 / 4;
    var volume = molesO2 * MOLAR_VOLUME;
    var percent = volume / airVolume * 100;
    if (percent >= 100) throw new Error('كتلة الحديد أكبر من اللي الهوا ده يشيله');
    return { percent: percent, oxygenVolume: volume, molesOxygen: molesO2 };
  }

  return {
    fromVolumeChange: fromVolumeChange,
    oxygenIn: oxygenIn,
    ironFor: ironFor,
    percentForIron: percentForIron
  };
}));
