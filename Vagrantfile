Vagrant.configure("2") do |config|

  config.vm.box = "ubuntu/jammy64"

  config.vm.hostname = "voxera"

  config.vm.network "forwarded_port", guest: 3000, host: 3000
"192.168.56.10"
  config.vm.provider "virtualbox" do |vb|
    vb.memory = "4096"
    vb.cpus = 4
  end

  config.vm.synced_folder ".", "/home/vagrant/app"

  config.vm.provision "shell", inline: <<-SHELL

    apt update

    apt install -y \
      curl \
      git \
      build-essential \
      ffmpeg

    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -

    apt install -y nodejs

    npm install -g npm

  SHELL

end
