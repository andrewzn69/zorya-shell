self:
{
  config,
  lib,
  pkgs,
  ...
}:
let
  cfg = config.programs.zorya;
  toml = pkgs.formats.toml { };
in
{
  options.programs.zorya = {
    enable = lib.mkEnableOption "zorya shell";
    package = lib.mkOption {
      type = lib.types.package;
      default = self.packages.${pkgs.stdenv.hostPlatform.system}.default;
    };
    settings = lib.mkOption {
      type = toml.type;
      default = { };
    };
  };

  config = lib.mkIf cfg.enable {
    home.packages = [ cfg.package ];
    xdg.configFile."zorya/config.toml" = lib.mkIf (cfg.settings != { }) {
      source = toml.generate "config.toml" cfg.settings;
    };
  };
}
